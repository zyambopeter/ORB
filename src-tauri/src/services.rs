use reqwest::{Client, RequestBuilder};
use serde_json::{json, Value};
use std::{
    collections::{HashMap, HashSet},
    io::{BufRead, BufReader},
    time::Duration,
};

fn vault(service: &str) -> Result<keyring::Entry, String> {
    if !matches!(service, "OpenAI" | "GitHub" | "Stripe" | "Plausible") {
        return Err("Unsupported provider".into());
    }
    keyring::Entry::new("studio.orb.island", service).map_err(|e| e.to_string())
}
#[tauri::command]
pub fn credential(service: &str, key: Option<String>) -> Result<bool, String> {
    let entry = vault(service)?;
    if let Some(k) = key {
        if k.is_empty() {
            entry.delete_credential().map_err(|e| e.to_string())?;
            return Ok(false);
        }
        entry.set_password(&k).map_err(|e| e.to_string())?;
    }
    Ok(entry.get_password().is_ok())
}
async fn fetch(req: RequestBuilder) -> Result<Value, String> {
    let res = req
        .send()
        .await
        .map_err(|_| "Connection failed. Check internet access.")?;
    if !res.status().is_success() {
        return Err(format!(
            "Provider returned HTTP {}. Check access and settings.",
            res.status()
        ));
    }
    res.json()
        .await
        .map_err(|_| "Unexpected provider response".into())
}
#[tauri::command]
pub async fn request(service: String, input: String) -> Result<String, String> {
    let c = Client::builder()
        .user_agent("ORB-Desktop/0.1")
        .timeout(Duration::from_secs(35))
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .map_err(|e| e.to_string())?;
    let key = || {
        vault(&service)?
            .get_password()
            .map_err(|_| format!("Add a {} key in Settings", service))
    };
    match service.as_str() {
        "Weather" => {
            let g = fetch(
                c.get("https://geocoding-api.open-meteo.com/v1/search")
                    .query(&[("name", input.as_str()), ("count", "1")]),
            )
            .await?;
            let place = &g["results"][0];
            if place["latitude"].is_null() {
                return Err("City not found".into());
            }
            let w = fetch(c.get("https://api.open-meteo.com/v1/forecast").query(&[
                ("latitude", place["latitude"].to_string()),
                ("longitude", place["longitude"].to_string()),
                ("current", "temperature_2m,wind_speed_10m".into()),
            ]))
            .await?;
            let now = &w["current"];
            Ok(format!(
                "{}, {} · {} °C · wind {} km/h",
                place["name"].as_str().unwrap_or(""),
                place["country_code"].as_str().unwrap_or(""),
                now["temperature_2m"],
                now["wind_speed_10m"]
            ))
        }
        "OpenAI" => {
            let v=fetch(c.post("https://api.openai.com/v1/chat/completions").bearer_auth(key()?).json(&json!({"model":"gpt-4.1-mini","messages":[{"role":"user","content":input}],"max_completion_tokens":800,"store":false}))).await?;
            v["choices"][0]["message"]["content"]
                .as_str()
                .map(String::from)
                .ok_or("No text returned".into())
        }
        "GitHub" => {
            if input.split('/').count() != 2
                || input.split('/').any(|s| {
                    s.is_empty()
                        || s == "."
                        || s == ".."
                        || !s
                            .bytes()
                            .all(|x| x.is_ascii_alphanumeric() || b"_-.".contains(&x))
                })
            {
                return Err("Use owner/repository".into());
            }
            let token = key().ok();
            let get = |path: &str| {
                let req = c.get(format!("https://api.github.com/repos/{input}/{path}"));
                if let Some(k) = &token {
                    req.bearer_auth(k)
                } else {
                    req
                }
            };
            let event = fetch(get("events?per_page=1")).await?;
            let deploy = fetch(get("deployments?per_page=1")).await?;
            let mut lines = vec![];
            if let Some(id) = deploy[0]["id"].as_u64() {
                let status = fetch(get(&format!("deployments/{id}/statuses?per_page=1"))).await?;
                lines.push(format!(
                    "Deployment #{id} · {} · {}",
                    deploy[0]["environment"].as_str().unwrap_or(""),
                    status[0]["state"].as_str().unwrap_or("created")
                ));
            }
            if let Some(kind) = event[0]["type"].as_str() {
                lines.push(format!(
                    "{} · {} · {}",
                    kind,
                    event[0]["actor"]["login"].as_str().unwrap_or(""),
                    event[0]["created_at"].as_str().unwrap_or("")
                ))
            }
            if lines.is_empty() {
                return Ok("No recent events or deployments".into());
            }
            Ok(lines.join("\n"))
        }
        "Stripe" => {
            let start = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_secs()
                - 30 * 86400;
            let v = fetch(
                c.get("https://api.stripe.com/v1/charges")
                    .bearer_auth(key()?)
                    .query(&[
                        ("limit", "100".to_string()),
                        ("created[gte]", start.to_string()),
                    ]),
            )
            .await?;
            let mut totals = HashMap::new();
            for ch in v["data"].as_array().ok_or("Missing charges")? {
                if ch["paid"] == true {
                    *totals
                        .entry(ch["currency"].as_str().unwrap_or(""))
                        .or_insert(0i64) += ch["amount_captured"].as_i64().unwrap_or(0)
                        - ch["amount_refunded"].as_i64().unwrap_or(0);
                }
            }
            Ok(format!(
                "30 days · {} · captured less refunds (minor units)\n{}",
                if v["has_more"] == true {
                    "latest 100 only"
                } else {
                    "all charges"
                },
                if totals.is_empty() {
                    "No paid charges".into()
                } else {
                    totals
                        .iter()
                        .map(|(k, v)| format!("{k} {v}"))
                        .collect::<Vec<_>>()
                        .join("\n")
                }
            ))
        }
        "Plausible" => {
            let v = fetch(
                c.get("https://plausible.io/api/v1/stats/aggregate")
                    .bearer_auth(key()?)
                    .query(&[
                        ("site_id", input.as_str()),
                        ("period", "7d"),
                        ("metrics", "visitors,pageviews"),
                    ]),
            )
            .await?;
            Ok(format!(
                "7 days · {} visitors · {} views",
                v["results"]["visitors"]["value"], v["results"]["pageviews"]["value"]
            ))
        }
        _ => Err("Unknown service".into()),
    }
}
#[tauri::command]
pub async fn usage() -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let home = std::path::PathBuf::from(
            std::env::var_os("USERPROFILE").ok_or("Missing Windows profile")?,
        );
        let mut report = vec![];
        for (name, dir) in [
            ("Claude Code", ".claude/projects"),
            ("Codex", ".codex/sessions"),
        ] {
            let mut seen = HashSet::new();
            let mut sum = 0u64;
            let mut records = 0;
            let mut files = walkdir::WalkDir::new(home.join(dir))
                .into_iter()
                .flatten()
                .filter(|f| {
                    f.file_type().is_file() && f.path().extension().is_some_and(|e| e == "jsonl")
                })
                .collect::<Vec<_>>();
            files.sort_by_key(|f| {
                std::cmp::Reverse(f.metadata().ok().and_then(|m| m.modified().ok()))
            });
            for f in files.iter().take(30) {
                let Ok(file) = std::fs::File::open(f.path()) else {
                    continue;
                };
                let mut latest = None;
                for line in BufReader::new(file).lines().map_while(Result::ok) {
                    let Ok(v) = serde_json::from_str::<Value>(&line) else {
                        continue;
                    };
                    if name == "Codex" {
                        if let Some(n) = v
                            .pointer("/payload/info/total_token_usage/total_tokens")
                            .and_then(Value::as_u64)
                        {
                            latest = Some(n)
                        }
                    } else if let Some(id) = v.pointer("/message/id").and_then(Value::as_str) {
                        let u = &v["message"]["usage"];
                        if u.is_object() && seen.insert(id.to_owned()) {
                            sum += u["input_tokens"].as_u64().unwrap_or(0)
                                + u["output_tokens"].as_u64().unwrap_or(0);
                            records += 1;
                        }
                    }
                }
                if let Some(n) = latest {
                    sum += n;
                    records += 1
                }
            }
            report.push(format!(
                "{name} · {}",
                if records == 0 {
                    "No readable usage records".into()
                } else {
                    format!("{sum} tokens")
                }
            ));
        }
        Ok(report.join("\n"))
    })
    .await
    .map_err(|e| e.to_string())?
}

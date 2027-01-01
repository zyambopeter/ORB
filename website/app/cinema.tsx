import { lazy, Suspense, useState, useRef } from "react";
import { X } from "lucide-react";
import { Demo, base } from "./island";
const TourPlayer = lazy(() => import("./tour-player"));
export function Showcase({ launch }: { launch: number }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const recording = process.env.NEXT_PUBLIC_ORB_VIDEO;
  return (
    <>
      <div className="flight-track">
        <Demo
          launch={launch}
          watch={() => {
            document.querySelector<HTMLAudioElement>("#demo audio")?.pause();
            modal.current?.showModal();
            setActive(true);
          }}
        />
      </div>
      <dialog
        ref={modal}
        className="cinema"
        aria-label="ORB product demo"
        onClose={() => setActive(false)}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <button
          className="close-cinema"
          aria-label="Close demo"
          onClick={() => modal.current?.close()}
        >
          <X size={18} />
        </button>
        {active &&
          (recording && !failed ? (
            <video
              controls
              playsInline
              autoPlay
              poster={base + "/launch.webp"}
              src={base + recording}
              onError={() => setFailed(true)}
            />
          ) : (
            <Suspense
              fallback={
                <div className="tour-loading" role="status">
                  Loading demo…
                </div>
              }
            >
              <TourPlayer />
            </Suspense>
          ))}
      </dialog>
    </>
  );
}

Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!define RELEASE "target/x86_64-pc-windows-gnu/release"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\studio.orb.island"
Name "ORB"
OutFile "../../ORB-0.1.0-x64-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\ORB"
SetCompressor /SOLID lzma
!define MUI_ICON "icons/icon.ico"
!define MUI_UNICON "icons/icon.ico"
!define MUI_WELCOMEPAGE_TITLE "Welcome to ORB"
!define MUI_WELCOMEPAGE_TEXT "Install ORB for this Windows account. Quit any previous copy from its tray menu first.$\r$\n$\r$\nMicrosoft Edge WebView2 Runtime is required to open ORB."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\orb.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
 ${IfNot} ${RunningX64}
 ${OrIfNot} ${AtLeastWin10}
   MessageBox MB_OK "ORB requires Windows 10 or 11 with x64 support."
   Abort
 ${EndIf}
 IfFileExists "$PROGRAMFILES32\Microsoft\EdgeWebView\Application\*" ready
 IfFileExists "$LOCALAPPDATA\Microsoft\EdgeWebView\Application\*" ready
 MessageBox MB_YESNO "WebView2 was not detected. Open Microsoft's runtime download page? Choose No if you already have it." IDNO ready
 ExecShell "open" "https://developer.microsoft.com/microsoft-edge/webview2/"
 Abort
 ready:
FunctionEnd

Section "Install"
 SetOutPath "$INSTDIR"
 File "${RELEASE}/orb.exe"
 File "${RELEASE}/WebView2Loader.dll"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\ORB.lnk" "$INSTDIR\orb.exe"
 WriteRegStr HKCU "${UNKEY}" "DisplayName" "ORB"
 WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "0.1.0"
 WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\orb.exe"
 WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
 WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd
Section "Uninstall"
 ClearErrors
 Delete "$INSTDIR\orb.exe"
 IfErrors 0 +3
 MessageBox MB_OK "Quit ORB from its tray menu and run uninstall again."
 Abort
 Delete "$INSTDIR\WebView2Loader.dll"
 Delete "$SMPROGRAMS\ORB.lnk"
 DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "ORB"
 DeleteRegKey HKCU "${UNKEY}"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
SectionEnd

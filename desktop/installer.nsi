Unicode true
!include "MUI2.nsh"
!define SHORT "نوته"
Name "${SHORT}"
OutFile "/tmp/el/Note-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Note"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!define MUI_ICON "/tmp/el/build/icon.ico"
!define MUI_UNICON "/tmp/el/build/icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Note.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Note"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section "Install"
  SetOutPath "$INSTDIR"
  File /r "/tmp/el/dist/win-unpacked/*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\${SHORT}.lnk" "$INSTDIR\Note.exe" "" "$INSTDIR\Note.exe" 0
  CreateShortCut "$SMPROGRAMS\${SHORT}.lnk" "$INSTDIR\Note.exe" "" "$INSTDIR\Note.exe" 0
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NoteApp" "DisplayName" "${SHORT} (Note)"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NoteApp" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NoteApp" "DisplayIcon" "$INSTDIR\Note.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NoteApp" "DisplayVersion" "1.0.0"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NoteApp" "NoModify" 1
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\${SHORT}.lnk"
  Delete "$SMPROGRAMS\${SHORT}.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NoteApp"
SectionEnd

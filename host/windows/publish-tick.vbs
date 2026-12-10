' Runs publish-tick.cmd with no window, so the task never flashes a console.
' An optional argument names the workflow (default publish.yml).
Dim fso, here, wf
Set fso = CreateObject("Scripting.FileSystemObject")
here = fso.GetParentFolderName(WScript.ScriptFullName)
wf = ""
If WScript.Arguments.Count > 0 Then wf = " " & WScript.Arguments(0)
WScript.Quit CreateObject("WScript.Shell").Run("""" & here & "\publish-tick.cmd""" & wf, 0, True)

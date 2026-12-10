# Registers the Windows tasks that start the engine's workflows on time (laptop clock, Amman):
#   SparrPublishTick  publish.yml at :56 every hour, 11:56 to 22:56 (posts, Story numbers, cleanup)
#   SparrProduceTick  produce.yml at 04:30, 09:30, 13:30 and 18:30 (a reel, a feed post and a Story a day
#                     need more than two builds; a missed start runs when the laptop wakes)
#   SparrStoryTick    story.yml at 16:15 (tonight on the map, only on a day with no other Story)
# Safe to run again; it replaces them. Remove with:
#   Unregister-ScheduledTask -TaskName SparrPublishTick, SparrProduceTick, SparrStoryTick -Confirm:$false
$vbs = Join-Path $PSScriptRoot 'publish-tick.vbs'
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -WakeToRun -RunOnlyIfNetworkAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 10)

$publish = New-ScheduledTaskTrigger -Daily -At '11:56'
$rep = New-ScheduledTaskTrigger -Once -At '11:56' -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Hours 11 -Minutes 30)
$publish.Repetition = $rep.Repetition
Register-ScheduledTask -TaskName 'SparrPublishTick' -Settings $settings -Trigger $publish -Force `
  -Action (New-ScheduledTaskAction -Execute 'wscript.exe' -Argument "`"$vbs`"") `
  -Description 'Starts the Sparr content engine publish workflow every hour; the workflow decides what is due.' | Out-Null

Register-ScheduledTask -TaskName 'SparrProduceTick' -Settings $settings -Force `
  -Trigger (New-ScheduledTaskTrigger -Daily -At '04:30'), (New-ScheduledTaskTrigger -Daily -At '09:30'), (New-ScheduledTaskTrigger -Daily -At '13:30'), (New-ScheduledTaskTrigger -Daily -At '18:30') `
  -Action (New-ScheduledTaskAction -Execute 'wscript.exe' -Argument "`"$vbs`" produce.yml") `
  -Description 'Starts the Sparr content engine produce workflow four times a day; the workflow decides what to build.' | Out-Null

Register-ScheduledTask -TaskName 'SparrStoryTick' -Settings $settings -Force `
  -Trigger (New-ScheduledTaskTrigger -Daily -At '16:15') `
  -Action (New-ScheduledTaskAction -Execute 'wscript.exe' -Argument "`"$vbs`" story.yml") `
  -Description 'Starts the Sparr tonight-on-the-map Story; the workflow posts only on a day with no other Story.' | Out-Null

Get-ScheduledTask -TaskName 'SparrPublishTick', 'SparrProduceTick', 'SparrStoryTick' | Get-ScheduledTaskInfo | Select-Object TaskName, NextRunTime, LastTaskResult

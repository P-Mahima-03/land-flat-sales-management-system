$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$credential = Get-Credential -UserName 'root' -Message 'Enter your local MySQL credentials'
if ($null -eq $credential) { throw 'Database credentials are required.' }
$previousUser = $env:SPRING_DATASOURCE_USERNAME
$previousPassword = $env:SPRING_DATASOURCE_PASSWORD
$previousProfile = $env:SPRING_PROFILES_ACTIVE
try {
    $env:SPRING_DATASOURCE_USERNAME = $credential.UserName
    $env:SPRING_DATASOURCE_PASSWORD = $credential.GetNetworkCredential().Password
    $env:SPRING_PROFILES_ACTIVE = 'local'
    & .\mvnw.cmd spring-boot:run
    if ($LASTEXITCODE -ne 0) { throw 'Backend stopped with an error. Check the output above.' }
} finally {
    $env:SPRING_DATASOURCE_USERNAME = $previousUser
    $env:SPRING_DATASOURCE_PASSWORD = $previousPassword
    $env:SPRING_PROFILES_ACTIVE = $previousProfile
}

param(
    [string]$MariaDbHome = 'C:\xampp\mysql',
    [string]$DataDirectory = (Join-Path $env:LOCALAPPDATA 'HorizonAcademy\mariadb-data'),
    [int]$Port = 3307
)
$ErrorActionPreference = 'Stop'
$dataPath = [IO.Path]::GetFullPath($DataDirectory)
if ($dataPath -match '[^\x00-\x7F]') { throw 'Choose a data directory with a Latin-only path for this MariaDB installation.' }
$server = Join-Path $MariaDbHome 'bin\mysqld.exe'
$installer = Join-Path $MariaDbHome 'bin\mysql_install_db.exe'
if (!(Test-Path -LiteralPath $server)) { throw 'MariaDB server executable not found. Set -MariaDbHome.' }
if (!(Test-Path -LiteralPath (Join-Path $dataPath 'mysql'))) {
    & $installer "--datadir=$dataPath" "--port=$Port"
    if ($LASTEXITCODE -ne 0) { throw 'MariaDB initialization failed.' }
}
& $server --no-defaults "--basedir=$MariaDbHome" "--datadir=$dataPath" "--port=$Port" --bind-address=127.0.0.1 --console

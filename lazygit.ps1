$message = Read-Host "Commit message"
if (-not $message) {
  Write-Host "Aborted - no commit message provided." -ForegroundColor Red
  exit
}

git add .
git commit -m $message
git push

Write-Host "Done. Deployed to Vercel." -ForegroundColor Green
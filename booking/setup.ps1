# Installation and Setup Script for Windows

# Install Axios in frontend
Write-Host "Installing frontend dependencies..." -ForegroundColor Green
cd frontend
npm install axios
cd ..

Write-Host "`n✅ Frontend dependencies installed!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Setup backend:" -ForegroundColor Yellow
Write-Host "   cd backend" -ForegroundColor White
Write-Host "   npm install" -ForegroundColor White
Write-Host "   cp .env.example .env" -ForegroundColor White
Write-Host "   # Edit .env with your MySQL credentials" -ForegroundColor Gray
Write-Host "   mysql -u root -p < schema.sql" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "2. In a new terminal, start frontend:" -ForegroundColor Yellow
Write-Host "   cd frontend" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "3. Access the application:" -ForegroundColor Yellow
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "   Backend:  http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "4. Default admin login:" -ForegroundColor Yellow
Write-Host "   Email:    admin@stayora.com" -ForegroundColor White
Write-Host "   Password: admin123" -ForegroundColor White

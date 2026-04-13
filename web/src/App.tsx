import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { FamilyPage } from './pages/FamilyPage'
import { HomePage } from './pages/HomePage'
import { InventoryPage } from './pages/InventoryPage'
import { MartPage } from './pages/MartPage'
import { MorePage } from './pages/MorePage'
import { ReceiptPage } from './pages/ReceiptPage'
import { RecipesPage } from './pages/RecipesPage'
import { ShoppingPage } from './pages/ShoppingPage'

/**
 * Yumyum 클라이언트 라우팅 루트입니다.
 */
function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="shopping" element={<ShoppingPage />} />
        <Route path="recipes" element={<RecipesPage />} />
        <Route path="more" element={<MorePage />} />
        <Route path="receipt" element={<ReceiptPage />} />
        <Route path="family" element={<FamilyPage />} />
        <Route path="mart" element={<MartPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App

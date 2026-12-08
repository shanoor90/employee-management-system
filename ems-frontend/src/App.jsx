

import './App.css'
import FooterComponent from './Component/FooterComponent'
import HeaderComponent from './Component/HeaderComponenet'
import ListEmployeeComponent from './Component/ListEmployeeComponent'
import EmployeeComponent from './Component/EmployeeComponent'
import ListDepartmentComponent from './Component/ListDepartmentComponent'
import DepartmentComponent from './Component/DepartmentComponent'
import DepartmentEmployeesComponent from './Component/DepartmentEmployeesComponent'
import {BrowserRouter,Route,Routes } from  'react-router-dom'
function App() {
 

  return (
    <>
    <BrowserRouter>
    <HeaderComponent/>
    <Routes>  
     {/* // http://localhost:3000 */}
    <Route path='/' element={<ListEmployeeComponent/>}></Route>
      {/* // http://localhost:3000/employees */}
    <Route path='/employees' element={<ListEmployeeComponent/>}></Route>
      {/* //http://localhost:3000/add-employee */}
    <Route path='/add-employee' element={<EmployeeComponent/>}></Route>
     {/* //http://localhost:3000/update-employee/1 */}
    <Route path='/update-employee/:id' element={<EmployeeComponent/>}></Route>
      {/* // http://localhost:3000/departments */}
    <Route path='/departments' element={<ListDepartmentComponent/>}></Route>
      {/* // http://localhost:3000/add-department */}
    <Route path='/add-department' element={<DepartmentComponent/>}></Route>
      {/* // http://localhost:3000/update-department/1 */}
    <Route path='/update-department/:id' element={<DepartmentComponent/>}></Route>
      {/* // http://localhost:3000/departments/1/employees */}
    <Route path='/departments/:id/employees' element={<DepartmentEmployeesComponent/>}></Route>
       </Routes>
      <FooterComponent/>
    </BrowserRouter>
    </>
    
  )
}

export default App

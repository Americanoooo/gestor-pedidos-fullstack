import { Routes, Route } from 'react-router-dom';
import Login from './Login';
import Produtos from './Produtos'
import './App.css'
import Cadastro from './Cadastro';
import RotaProtegida from './RotaProtegida';
import Pedidos from './Pedidos';
import Navbar from './Navbar';
import CriarPedido from './CriarPedido';
import Admin from './Admin';

function App() {

  return (
    <>
      <Navbar />
      <Routes>
        <Route path='/' element={<Produtos/>}/>
        <Route path='/login' element={<Login />}/>
        <Route path='/register' element={<Cadastro/>}/>
        <Route path='/pedidos' element={
          <RotaProtegida>
            <Pedidos />
          </RotaProtegida>
        }/>
        <Route path='/criar-pedido' element={
        <RotaProtegida>
          <CriarPedido />
        </RotaProtegida>
      }>
      </Route>
      <Route path='/admin' element={
        <RotaProtegida>
          <Admin/>
        </RotaProtegida>
      }>
      </Route>
      </Routes>
      
    </>
  )
}

export default App

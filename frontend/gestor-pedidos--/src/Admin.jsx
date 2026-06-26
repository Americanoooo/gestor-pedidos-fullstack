import { useEffect, useState } from "react";
import { useFetchAutenticado } from "./useFetchAutenticado";

function Admin() {
  const [pedidos, setPedidos] = useState([]);
  const fetchAutenticado= useFetchAutenticado();
  function buscarPedidos() {

    fetchAutenticado("http://localhost:3000/admin/pedidos")
      .then((resposta) => resposta.json())
      .then((dados) => setPedidos(dados))
      .catch((erro) => console.log("erro ao conectar ao servidor", erro));
  }
  useEffect(() => {
    buscarPedidos();
  }, []);

  function atualizarStatus(pedidoId, novoStatus) {
    fetchAutenticado(`http://localhost:3000/admin/pedidos/${pedidoId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: novoStatus }),
    })
      .then((resposta) => resposta.json())
      .then(() => buscarPedidos())
      .catch((erro) => console.log("erro ao conectar com o servidor", erro));
  }

  const statusConfig = {
    pendente: { label: 'Pendente', cls: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800' },
    enviado:  { label: 'Enviado',  cls: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' },
    entregue: { label: 'Entregue', cls: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' },
  };

  const pendentes = pedidos.filter(p => p.status === 'pendente').length;
  const enviados  = pedidos.filter(p => p.status === 'enviado').length;
  const entregues = pedidos.filter(p => p.status === 'entregue').length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-blue-500 to-blue-700 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Painel Admin</h1>
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Gerencie e atualize o status de todos os pedidos</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total',      value: pedidos.length, color: 'text-gray-900 dark:text-white',        bg: 'bg-gray-50 dark:bg-gray-800/60' },
          { label: 'Pendentes',  value: pendentes,      color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
          { label: 'Enviados',   value: enviados,       color: 'text-blue-600 dark:text-blue-400',     bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Entregues',  value: entregues,      color: 'text-green-600 dark:text-green-400',   bg: 'bg-green-50 dark:bg-green-900/20' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-2xl border border-gray-100 dark:border-gray-800 p-4 text-center`}>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-medium">{label}</p>
          </div>
        ))}
      </div>

      {/* Lista de pedidos */}
      {pedidos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="font-semibold text-gray-700 dark:text-gray-300">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {pedidos.map((pedido) => {
            const total = pedido.itens.reduce((acc, item) => acc + Number(item.preco_unitario) * item.quantidade, 0);
            const status = statusConfig[pedido.status] ?? { label: pedido.status, cls: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700' };

            return (
              <div key={pedido.pedido_id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">

                {/* Cabeçalho do card */}
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white text-sm">Pedido #{pedido.pedido_id}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">Usuário #{pedido.usuario_id}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${status.cls}`}>
                    {status.label}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
                    {new Date(pedido.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Itens */}
                <div className="px-6 py-4 flex flex-col gap-2">
                  {pedido.itens.map((item) => (
                    <div key={item.produto_id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <span className="w-5 h-5 rounded-md bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-500 dark:text-gray-400 shrink-0">
                          {item.quantidade}
                        </span>
                        <span>{item.produto_nome}</span>
                      </div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">
                        {Number(item.preco_unitario).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        <span className="text-gray-400 dark:text-gray-600"> × {item.quantidade}</span>
                      </span>
                    </div>
                  ))}
                </div>

                {/* Rodapé: total + select de status */}
                <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-gray-400 dark:text-gray-500 block">Total do pedido</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">
                      {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>

                  {/* Select de status estilizado */}
                  <div className="relative">
                    <select
                      value={pedido.status}
                      onChange={(e) => atualizarStatus(pedido.pedido_id, e.target.value)}
                      className="appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 cursor-pointer"
                    >
                      <option value="pendente">Pendente</option>
                      <option value="enviado">Enviado</option>
                      <option value="entregue">Entregue</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export default Admin;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFetchAutenticado } from './useFetchAutenticado';

function Pedidos(){
    const [pedidos, setPedidos]=useState([])
    const fetchAutenticado = useFetchAutenticado();


    useEffect(()=>{
      
        fetchAutenticado('http://localhost:3000/pedidos')
        .then(resposta=> resposta.json())
        .then(dados => setPedidos(dados))
        .catch(erro =>console.log('erro ao buscar pedidos:', erro))
    }, [])


    const statusConfig = {
        pendente:   { label: 'Pendente',   cls: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800' },
        confirmado: { label: 'Confirmado', cls: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' },
        entregue:   { label: 'Entregue',   cls: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' },
        cancelado:  { label: 'Cancelado',  cls: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800' },
    };

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Meus Pedidos</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Histórico completo dos seus pedidos</p>
                </div>
                <Link
                    to="/criar-pedido"
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm hover:shadow-md transition-all duration-200 shrink-0"
                >
                    + Novo Pedido
                </Link>
            </div>

            {/* Estado vazio */}
            {pedidos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Nenhum pedido ainda</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">Seus pedidos aparecerão aqui depois de criados.</p>
                    <Link
                        to="/criar-pedido"
                        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm hover:shadow-md transition-all duration-200"
                    >
                        Fazer primeiro pedido
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {pedidos.map((pedido) => {
                        const total = pedido.itens.reduce((acc, item) => acc + Number(item.preco_unitario) * item.quantidade, 0);
                        const status = statusConfig[pedido.status] ?? { label: pedido.status, cls: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700' };

                        return (
                            <div key={pedido.pedido_id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">

                                {/* Cabeçalho do pedido */}
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                            </svg>
                                        </div>
                                        <span className="font-bold text-gray-900 dark:text-white">Pedido #{pedido.pedido_id}</span>
                                    </div>
                                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${status.cls}`}>
                                        {status.label}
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

                                {/* Rodapé com total */}
                                <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{pedido.itens.length} {pedido.itens.length === 1 ? 'item' : 'itens'}</span>
                                    <div className="text-right">
                                        <span className="text-xs text-gray-400 dark:text-gray-500 block">Total</span>
                                        <span className="font-bold text-blue-600 dark:text-blue-400">
                                            {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                        </span>
                                    </div>
                                </div>

                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    )
}
export default Pedidos;
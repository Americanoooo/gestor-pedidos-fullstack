import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Produtos(){
    const [produtos, setProdutos] = useState([])
  
  useEffect(()=>{
    fetch('http://localhost:3000/produtos')
    .then(resposta => resposta.json())
    .then(dados => setProdutos(dados))
    .catch(erro => console.log('erro ao buscar:', erro))
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

      {/* Header da página */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Nossos Produtos</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Escolha os itens e monte o seu pedido</p>
      </div>

      {/* Estado vazio / carregando */}
      {produtos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Carregando produtos...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {produtos.map((produto) => (
            <div
              key={produto.id}
              className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
            >
              {/* Faixa decorativa */}
              <div className="h-2 bg-linear-to-r from-blue-500 to-blue-600" />

              <div className="p-6 flex flex-col gap-4 flex-1">
                {/* Ícone + nome */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                    </svg>
                  </div>
                  <h2 className="font-semibold text-gray-900 dark:text-white text-base leading-snug pt-1">
                    {produto.nome}
                  </h2>
                </div>

                {/* Preço */}
                <div className="mt-auto">
                  <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide font-medium mb-0.5">Preço</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                </div>

                {/* CTA */}
                <Link
                  to="/criar-pedido"
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm text-center shadow-sm hover:shadow-md transition-all duration-200"
                >
                  Fazer pedido
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
export default Produtos;
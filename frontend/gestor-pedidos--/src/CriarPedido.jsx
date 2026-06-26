import { useState, useEffect, useContext  } from 'react';
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";

function CriarPedido(){
    const [produtos, setProdutos]=useState([])
    const [quantidades, setQuantidades]=useState({})
    const [toast, setToast]=useState(null);
    const [toastVisible, setToastVisible]=useState(false);
     const {setLogado } = useContext(AuthContext);
      const navigate = useNavigate();

    useEffect(()=>{
        fetch('http://localhost:3000/produtos')
        .then(resposta=> resposta.json())
        .then(dados=> setProdutos(dados))
        .catch(erro => console.log('erro', erro))

    }, []);

    function mudarQuantidade(produtoId, valor){
        setQuantidades({...quantidades, [produtoId]: Number(valor)})
        console.log({...quantidades, [produtoId]: Number(valor)})
    }
    
    async function fazerPedido(){
        const token = localStorage.getItem('token');

        const itens = Object.entries(quantidades)
        .filter(([produtoId, qtd])=> qtd > 0)
        .map(([produtoId, qtd])=> ({
            produto_id: Number(produtoId),
            quantidade:qtd
        }))
    ;

        if(itens.length ===0){
            mostrarToast('Selecione pelo menos um produto', 'erro');
            return;
        }

        try{
            const resposta = await fetch('http://localhost:3000/pedidos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({itens})
            });

            const dados = await resposta.json();

            if(resposta.status ===401){
                mostrarToast('Sua sessão expirou, faça login novamente', 'erro');
                localStorage.removeItem('token')
                setLogado(false)
                setTimeout(() => navigate('/login'), 1500);
                return;
            }

            if(!resposta.ok){
                mostrarToast('Erro ao fazer pedido', 'erro');
                
                return;
            }
            

            mostrarToast('Pedido criado com sucesso', 'sucesso')
            setQuantidades({});
        }catch(erro){
            mostrarToast('Erro ao fazer pedido', 'erro');
            console.log('erro', erro);
        }
    }
    function mostrarToast(mensagem, tipo){
        setToast({mensagem, tipo});
        requestAnimationFrame(()=> requestAnimationFrame(()=> setToastVisible(true)));
        setTimeout(()=>{
            setToastVisible(false);
            setTimeout(()=> setToast(null), 300);
        }, 5000);
    }

    const total = produtos.reduce((acc, p) => acc + (quantidades[p.id] || 0) * Number(p.preco), 0);
    const itensSelecionados = produtos.filter(p => (quantidades[p.id] || 0) > 0);

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

            {toast && (
                <div className={`fixed z-[100] top-4 left-4 px-4 py-3 rounded-lg shadow-lg text-white transition-all duration-300 ${toast.tipo === 'sucesso' ? 'bg-green-600' : 'bg-red-600'} ${toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
                    {toast.mensagem}
                </div>
            )}
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Fazer Pedido</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Selecione os produtos e as quantidades desejadas</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 items-start">

                {/* Lista de produtos */}
                <div className="lg:col-span-2 flex flex-col gap-3">
                    {produtos.length === 0 && (
                        <p className="text-gray-400 dark:text-gray-500 text-sm">Carregando produtos...</p>
                    )}
                    {produtos.map((produto) => (
                        <div
                            key={produto.id}
                            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow duration-200 p-5 flex items-center gap-4"
                        >
                            {/* Ícone */}
                            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                                </svg>
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 dark:text-white truncate">{produto.nome}</p>
                                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mt-0.5">
                                    {Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </p>
                            </div>

                            {/* Stepper */}
                            <div className="flex items-center gap-1 shrink-0">
                                <button
                                    onClick={() => mudarQuantidade(produto.id, Math.max(0, (quantidades[produto.id] || 0) - 1))}
                                    className="w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 font-bold text-lg leading-none transition-colors cursor-pointer flex items-center justify-center"
                                >
                                    −
                                </button>
                                <input
                                    type='number'
                                    min='0'
                                    value={quantidades[produto.id] || 0}
                                    onChange={(e) => mudarQuantidade(produto.id, e.target.value)}
                                    className="w-12 h-8 text-center text-sm font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                />
                                <button
                                    onClick={() => mudarQuantidade(produto.id, (quantidades[produto.id] || 0) + 1)}
                                    className="w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 font-bold text-lg leading-none transition-colors cursor-pointer flex items-center justify-center"
                                >
                                    +
                                </button>
                            </div>

                            {/* Subtotal */}
                            <p className={`text-sm font-bold shrink-0 w-20 text-right transition-opacity duration-200 ${(quantidades[produto.id] || 0) > 0 ? 'text-gray-800 dark:text-gray-200 opacity-100' : 'opacity-0'}`}>
                                {(Number(produto.preco) * (quantidades[produto.id] || 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Painel de resumo */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 sticky top-20">
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-5">Resumo do Pedido</h3>

                        {itensSelecionados.length === 0 ? (
                            <p className="text-sm text-gray-400 dark:text-gray-500 mb-5">Nenhum item selecionado ainda.</p>
                        ) : (
                            <div className="flex flex-col gap-2 mb-5">
                                {itensSelecionados.map(p => (
                                    <div key={p.id} className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600 dark:text-gray-400 truncate pr-2">{p.nome} <span className="font-medium">×{quantidades[p.id]}</span></span>
                                        <span className="text-gray-800 dark:text-gray-200 font-semibold shrink-0">
                                            {(Number(p.preco) * quantidades[p.id]).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-5">
                            <div className="flex justify-between items-center">
                                <span className="font-semibold text-gray-700 dark:text-gray-300">Total</span>
                                <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                    {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={fazerPedido}
                            className="w-full py-3 px-4 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer text-sm"
                        >
                            Confirmar Pedido
                        </button>
                    </div>
                </div>

            </div>
        </div>
    )
}
export default CriarPedido;
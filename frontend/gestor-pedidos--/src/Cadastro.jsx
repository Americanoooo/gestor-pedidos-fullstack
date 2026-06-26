import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';


function Cadastro(){
    const [email, setEmail]=useState('')
    const [senha, setSenha]=useState('')
    const [nome, setNome]=useState('')
    const [erro, setErro]=useState('')
    const navigate = useNavigate();

    async function Cadastrar(){
        
        setErro('');
        try{
            const resposta = await fetch('http://localhost:3000/register',{
                method: 'POST',
                headers:{'Content-Type': 'application/json'},
                body:JSON.stringify({email, senha, nome})
            });
            const dados = await resposta.json();
            if(!resposta.ok){
                return setErro(dados.erro || "Não foi possivel realizar o cadastro")
            }

            console.log("Cadastro efetuado com sucesso")
            navigate('/login')
        }catch(erro){
            setErro("Não foi possivel conectar ao servidor")
        }

    }

    const inputClass = 'w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm';

    return (
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-sm">

                {/* Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-8">

                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex w-14 h-14 rounded-2xl bg-linear-to-br from-blue-500 to-blue-700 items-center justify-center shadow-lg mb-4">
                            <span className="text-white font-bold text-xl">GP</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Criar conta</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Preencha os dados para se cadastrar</p>
                    </div>

                    {/* Campos */}
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                            <input
                                value={nome}
                                placeholder='Seu nome completo'
                                onChange={(e) => setNome(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                            <input
                                type='email'
                                placeholder='seu@email.com'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Senha</label>
                            <input
                                type='password'
                                placeholder='••••••••'
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        {/* Feedback de erro */}
                        <p className="text-red-500 dark:text-red-400 text-sm min-h-5">{erro}</p>

                        <button
                            onClick={Cadastrar}
                            className="w-full py-2.5 px-4 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer text-sm"
                        >
                            Cadastrar
                        </button>

                        <div className="relative my-1">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200 dark:border-gray-700" />
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span className="bg-white dark:bg-gray-900 px-2 text-gray-400">ou</span>
                            </div>
                        </div>

                        <Link
                            to='/login'
                            className="w-full py-2.5 px-4 rounded-lg border-2 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 font-semibold text-sm text-center transition-all duration-200"
                        >
                            Já tenho conta
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )

}
export default Cadastro;
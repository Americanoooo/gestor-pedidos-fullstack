import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';

export function useFetchAutenticado(){
    const {setLogado} = useContext(AuthContext);
    const navigate = useNavigate();

    async function fetchAutenticado(url, opcoes = {}){
        const token = localStorage.getItem('token');

        const resposta = await fetch(url, {
            ...opcoes,
            headers:{
                ...opcoes.headers,
                'Authorization': `Bearer ${token}`
            }
        });

        if(resposta.status ===401){
            localStorage.removeItem('token');
            setLogado(false);
            navigate('/login')
            throw new Error('Sessao expirada')
        }
        return resposta;
    }
    return fetchAutenticado;

}

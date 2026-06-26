require('dotenv').config();
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

function autenticar(req, res, next){
    const header = req.headers['authorization'];

    if(!header){
        return res.status(401).json({erro: "token não fornecido"});
    }
    
    const token = header.split(' ')[1];

    try{
        const payload= jwt.verify(token, JWT_SECRET);
        req.usuario = payload;
        next();
    }catch(erro){
        return res.status(401).json({erro: 'token inválido'})
    }
}

function apenasAdmin(req, res, next){
    if(req.usuario.papel !== 'admin'){
        return res.status(403).json({erro: 'acesso restrito a administradores'});
    }
    next();
}


module.exports = {autenticar, apenasAdmin};
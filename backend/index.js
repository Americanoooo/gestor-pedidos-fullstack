require('dotenv').config();
const express = require('express');
const db = require('./db');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const bcrypt=require('bcrypt');
const {autenticar, apenasAdmin} = require('./auth')

const jwt= require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET;


app.post('/register', async (req, res)=>{
    const {nome, email, senha}=req.body;

    
    
    const [usuarios] = await db.query(
        'SELECT * FROM  usuarios WHERE email = ?',
        [email]
    )

    if(usuarios.length > 0){
        return res.status(409).json({erro: 'Email já cadastrado'})
    }

    const senha_hash = await bcrypt.hash(senha, 10);
    
    const [resultado] = await db.query(
        'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
        [nome, email, senha_hash]
    );

    res.status(201).json({id: resultado.insertId, nome, email});
})

app.post('/login', async(req, res)=>{
    const {email, senha} = req.body;

    const[usuarios]=await db.query(
        'SELECT *FROM usuarios WHERE email=?',
        [email]
    );
    if(usuarios.length ===0){
        return res.status(401).json({erro: 'email ou senha incorreta'});
    }
    const usuario = usuarios[0]
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);

    if(!senhaCorreta){
        return res.status(401).json({erro: 'email ou senha incorreta'})
    }
    const token = jwt.sign(
        {id: usuario.id, papel: usuario.papel},
        JWT_SECRET,
        {expiresIn: '1h'}
    )
    res.json({ token })
})

app.get('/perfil', autenticar, (req, res)=>{
    res.json({mensagem: 'você está autenticado!', usuario: req.usuario})
})

app.get("/", (req, res)=>{
    res.send("servidor de pé!");
});

app.get('/produtos', async(req, res)=>{
    const [produtos]= await db.query('SELECT * FROM produtos');
    res.json(produtos);
})

app.post('/pedidos', autenticar, async(req, res)=>{
    const {itens}=req.body;
    const usuario_id = req.usuario.id;

    const conexao =await db.getConnection();

    try{
        await conexao.beginTransaction();
        
        const [pedido] = await conexao.query(
            'INSERT INTO pedidos (usuario_id) VALUES(?)',
            [usuario_id]
        );
        const pedido_id = pedido.insertId;

        for(const item of itens){
            const [produtos] = await conexao.query(
                'SELECT preco FROM produtos WHERE id = ?',
                [item.produto_id]
            );
            const preco_unitario = produtos[0].preco;

            await conexao.query(
                'INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ? ,? )' ,
                [pedido_id, item.produto_id, item.quantidade, preco_unitario]
            );
        }
        await conexao.commit();
        res.status(201).json({id: pedido_id, mensagem:'pedido criado'})
    }catch(erro){
        console.log(erro);
        await conexao.rollback();
        res.status(500).json({erro: 'erro ao criar pedido'});
    }finally{
        conexao.release();
    }
})

app.get('/pedidos', autenticar, async(req, res)=>{
    const usuario_id = req.usuario.id;

    const [linhas]= await db.query(
     `SELECT
        pedidos.id AS pedido_id,
        produtos.nome AS produto_nome,
        pedidos.status,
        pedidos.created_at,
        pedido_itens.produto_id,
        pedido_itens.quantidade,
        pedido_itens.preco_unitario
        FROM pedidos
        JOIN pedido_itens ON pedido_itens.pedido_id = pedidos.id
        JOIN produtos ON pedido_itens.produto_id = produtos.id
        WHERE pedidos.usuario_id = ?`,
        [usuario_id]
    );

    const pedidosMap = {}
    for(const linha of linhas){
        if(!pedidosMap[linha.pedido_id]){
            pedidosMap[linha.pedido_id] ={
                pedido_id: linha.pedido_id,
                status: linha.status,
                created_at:linha.created_at,
                itens:[]
            };
        }

        pedidosMap[linha.pedido_id].itens.push({
            produto_id:linha.produto_id,
            produto_nome:linha.produto_nome,
            quantidade: linha.quantidade,
            preco_unitario:linha.preco_unitario
        });
    }
    const pedidos= Object.values(pedidosMap)
    res.json(pedidos);
});

app.get('/admin/pedidos', autenticar, apenasAdmin, async (req,res)=>{
    const [linhas] = await db.query(
         `SELECT
    pedidos.id AS pedido_id,
    pedidos.usuario_id,
    produtos.nome AS produto_nome,
    pedidos.status,
    pedidos.created_at,
    pedido_itens.produto_id,
    pedido_itens.quantidade,
    pedido_itens.preco_unitario
    FROM pedidos
    JOIN pedido_itens ON pedido_itens.pedido_id = pedidos.id
    JOIN produtos ON pedido_itens.produto_id = produtos.id`
    );

    const pedidosMap = {}
    for(const linha of linhas){
        if(!pedidosMap[linha.pedido_id]){
            pedidosMap[linha.pedido_id]={
                pedido_id: linha.pedido_id,
                usuario_id: linha.usuario_id,
                status:linha.status,
                created_at: linha.created_at,
                itens:[]
            };
        }
        
        pedidosMap[linha.pedido_id].itens.push({
            produto_id: linha.produto_id,
            produto_nome: linha.produto_nome,
            quantidade: linha.quantidade,
            preco_unitario: linha.preco_unitario
        });
    }
    const pedidos = Object.values(pedidosMap)
    res.json(pedidos);
});

app.patch('/admin/pedidos/:id', autenticar, apenasAdmin, async(req, res)=>{
    const {id}=req.params;
    const {status}=req.body;

    const [resultado] =await db.query(
        'UPDATE pedidos SET status = ? WHERE id = ?',
        [status, id]
    );

    if(resultado.affectedRows ===0){
        return res.status(404).json({erro: 'pedido não encontrado'})
    }
    
    res.json({mensagem: 'status atualizado'})
})

app.listen(3000, ()=>{
    console.log("rodando paizao")
    
});
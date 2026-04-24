import { useState, useEffect } from 'react';
import { Trash2, X } from 'lucide-react';

// Estilo global para opções do select
const selectOptionStyle = `
  select option {
    background-color: #1a1a2e;
    color: #fff;
  }
  select option:checked {
    background-color: #FF6B6B;
    color: #fff;
  }
`;

if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = selectOptionStyle;
  document.head.appendChild(style);
}

interface Registro {
  id: string;
  nome: string;
  whatsapp: string;
  endereco: string;
  categoria: string;
  valor: number;
  dataVencimento: string;
  descricao: string;
  dataRegistro: string;
}

interface Mensagem {
  id: string;
  nome: string;
  whatsapp: string;
  texto: string;
  dataEnvio: string;
}

export default function Home() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [clientes, setClientes] = useState<string[]>([]);
  const [filtroCliente, setFiltroCliente] = useState<string | null>(null);
  const [alerta, setAlerta] = useState<{ msg: string; tipo: 'success' | 'error' } | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    whatsapp: '',
    endereco: '',
    categoria: '',
    valor: '',
    dataVencimento: '',
    descricao: '',
  });

  // Carregar dados do localStorage ao montar
  useEffect(() => {
    carregarTudo();
  }, []);

  // Limpar alerta após 5 segundos
  useEffect(() => {
    if (alerta) {
      const timer = setTimeout(() => setAlerta(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alerta]);

  const carregarTudo = () => {
    carregarRegistros();
    carregarMensagens();
  };

  const carregarRegistros = () => {
    const regs = JSON.parse(localStorage.getItem('registros_credito') || '[]') as Registro[];
    setRegistros(regs);
    const clientesUnicos = Array.from(new Set(regs.map(r => r.nome)));
    setClientes(clientesUnicos);
  };

  const carregarMensagens = () => {
    const msgs = JSON.parse(localStorage.getItem('mensagens_whatsapp') || '[]') as Mensagem[];
    setMensagens(msgs);
  };

  const mostrarAlerta = (msg: string, tipo: 'success' | 'error') => {
    setAlerta({ msg, tipo });
  };

  const registrarMensagemNoHistorico = (dados: typeof formData, texto: string) => {
    const mensagens = JSON.parse(localStorage.getItem('mensagens_whatsapp') || '[]') as Mensagem[];
    const novaMensagem: Mensagem = {
      id: 'msg_' + Date.now(),
      nome: dados.nome,
      whatsapp: dados.whatsapp,
      texto: texto,
      dataEnvio: new Date().toISOString(),
    };
    mensagens.push(novaMensagem);
    localStorage.setItem('mensagens_whatsapp', JSON.stringify(mensagens));
    carregarMensagens();
  };

  const enviarWhatsApp = (dados: typeof formData) => {
    const numero = dados.whatsapp.replace(/\D/g, '');
    const valorFormatado = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(parseFloat(dados.valor));
    const mensagem = `🌟 Gif Credit book\n👤 Caderneta de registro de crédito\n\n📋 NOVO REGISTRO DE ${dados.categoria.toUpperCase()}\n\n👤 Nome: ${dados.nome}\n📍 Endereço: ${dados.endereco}\n📝 Descrição: ${dados.descricao}\n💰 Valor: ${valorFormatado}\n📅 Vencimento: ${new Date(dados.dataVencimento).toLocaleDateString('pt-BR')}\n\n🔐 Registrado no Gif Credit book`;
    
    registrarMensagemNoHistorico(dados, mensagem);
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`, '_blank');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const novoRegistro: Registro = {
      id: 'reg_' + Date.now(),
      nome: formData.nome,
      whatsapp: formData.whatsapp,
      endereco: formData.endereco,
      categoria: formData.categoria,
      valor: parseFloat(formData.valor),
      dataVencimento: formData.dataVencimento,
      descricao: formData.descricao,
      dataRegistro: new Date().toISOString(),
    };

    const regs = JSON.parse(localStorage.getItem('registros_credito') || '[]') as Registro[];
    regs.push(novoRegistro);
    localStorage.setItem('registros_credito', JSON.stringify(regs));

    enviarWhatsApp(formData);
    mostrarAlerta('✅ Registro efetuado e histórico atualizado!', 'success');
    setFormData({
      nome: '',
      whatsapp: '',
      endereco: '',
      categoria: '',
      valor: '',
      dataVencimento: '',
      descricao: '',
    });
    carregarTudo();
  };

  const deletarRegistro = (id: string) => {
    if (confirm('Deseja realmente excluir este registro?')) {
      let regs = JSON.parse(localStorage.getItem('registros_credito') || '[]') as Registro[];
      regs = regs.filter(r => r.id !== id);
      localStorage.setItem('registros_credito', JSON.stringify(regs));
      carregarTudo();
      mostrarAlerta('✅ Registro removido.', 'success');
    }
  };

  const deletarMensagem = (id: string) => {
    if (confirm('Deseja excluir este registro de mensagem?')) {
      let msgs = JSON.parse(localStorage.getItem('mensagens_whatsapp') || '[]') as Mensagem[];
      msgs = msgs.filter(m => m.id !== id);
      localStorage.setItem('mensagens_whatsapp', JSON.stringify(msgs));
      carregarMensagens();
      mostrarAlerta('✅ Histórico de mensagem removido.', 'success');
    }
  };

  const aplicarFiltro = (nome: string) => {
    setFiltroCliente(nome);
    setTimeout(() => {
      document.getElementById('tabelaCorpo')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 0);
  };

  const limparFiltro = () => {
    setFiltroCliente(null);
  };

  const registrosFiltrados = filtroCliente 
    ? registros.filter(r => r.nome === filtroCliente).sort((a, b) => new Date(b.dataRegistro).getTime() - new Date(a.dataRegistro).getTime())
    : registros.sort((a, b) => new Date(b.dataRegistro).getTime() - new Date(a.dataRegistro).getTime());

  const mensagensFiltradas = filtroCliente
    ? mensagens.filter(m => m.nome === filtroCliente).sort((a, b) => new Date(b.dataEnvio).getTime() - new Date(a.dataEnvio).getTime())
    : mensagens.sort((a, b) => new Date(b.dataEnvio).getTime() - new Date(a.dataEnvio).getTime());

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
      <div className="max-w-4xl mx-auto px-5 py-8">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold mb-2" style={{ color: '#FF6B6B' }}>🌟 Gif Credit book</h1>
          <p className="text-lg" style={{ color: '#aaa' }}>Caderneta de registro de crédito</p>
        </div>

        {/* Form Container */}
        <div className="mb-10 p-8 rounded-2xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 107, 107, 0.3)', backdropFilter: 'blur(10px)', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)' }}>
          {/* Info Box */}
          <div className="mb-6 p-4 rounded" style={{ background: 'rgba(33, 150, 243, 0.1)', borderLeft: '4px solid #2196F3' }}>
            <p style={{ fontSize: '0.9rem', color: '#2196F3' }}>ℹ️ Preencha os campos para registrar um novo crédito. Clique no nome de uma pessoa para ver apenas o histórico de compra dela.</p>
          </div>

          {/* Alerta */}
          {alerta && (
            <div className="mb-6 p-4 rounded animate-in fade-in slide-in-from-top-2" style={{
              background: alerta.tipo === 'success' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)',
              border: `1px solid ${alerta.tipo === 'success' ? '#4CAF50' : '#F44336'}`,
              color: alerta.tipo === 'success' ? '#4CAF50' : '#F44336',
            }}>
              {alerta.msg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Seção: Dados Pessoais */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-6 pb-3" style={{ color: '#FF6B6B', borderBottom: '2px solid #FF6B6B' }}>👤 Dados Pessoais</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#ddd' }}>Pessoa que Comprou <span style={{ color: '#FF6B6B' }}>*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Nome de quem fez a compra"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full p-3 rounded border transition-all" 
                    style={{ background: '#1a1a2e', color: '#fff', borderColor: 'rgba(255, 107, 107, 0.3)' }}
                    onFocus={(e) => { e.target.style.borderColor = '#FF6B6B'; e.target.style.background = 'rgba(255, 107, 107, 0.1)'; e.target.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.2)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 107, 107, 0.3)'; e.target.style.background = '#1a1a2e'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#ddd' }}>WhatsApp <span style={{ color: '#FF6B6B' }}>*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 5500900000000"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    className="w-full p-3 rounded border transition-all"
                    style={{ background: '#1a1a2e', color: '#fff', borderColor: 'rgba(255, 107, 107, 0.3)' }}
                    onFocus={(e) => { e.target.style.borderColor = '#FF6B6B'; e.target.style.background = 'rgba(255, 107, 107, 0.1)'; e.target.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.2)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 107, 107, 0.3)'; e.target.style.background = '#1a1a2e'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#ddd' }}>Endereço <span style={{ color: '#FF6B6B' }}>*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Rua, Número, Bairro, Cidade"
                  value={formData.endereco}
                  onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                  className="w-full p-3 rounded border transition-all"
                  style={{ background: '#1a1a2e', color: '#fff', borderColor: 'rgba(255, 107, 107, 0.3)' }}
                  onFocus={(e) => { e.target.style.borderColor = '#FF6B6B'; e.target.style.background = 'rgba(255, 107, 107, 0.1)'; e.target.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.2)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 107, 107, 0.3)'; e.target.style.background = '#1a1a2e'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Seção: Detalhes do Crédito */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-6 pb-3" style={{ color: '#FF6B6B', borderBottom: '2px solid #FF6B6B' }}>💰 Detalhes do Crédito</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#ddd' }}>Categoria <span style={{ color: '#FF6B6B' }}>*</span></label>
                  <select
                    required
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                    className="w-full p-3 rounded border transition-all"
                    style={{ background: '#000000', color: '#fff', borderColor: 'rgba(255, 107, 107, 0.3)' }}
                    onFocus={(e) => { e.target.style.borderColor = '#FF6B6B'; e.target.style.background = 'rgba(255, 107, 107, 0.1)'; e.target.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.2)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 107, 107, 0.3)'; e.target.style.background = '#000000'; e.target.style.boxShadow = 'none'; }}
                  >
                    <option value="">Selecione a categoria...</option>
                    <optgroup label="Cereais e Grãos">
                      <option value="Arroz">Arroz</option>
                      <option value="Feijão">Feijão</option>
                      <option value="Milho">Milho</option>
                      <option value="Trigo">Trigo</option>
                      <option value="Aveia">Aveia</option>
                    </optgroup>
                    <optgroup label="Hortifruti (Frutas, Legumes e Verduras)">
                      <option value="Frutas Frescas">Frutas Frescas</option>
                      <option value="Legumes">Legumes</option>
                      <option value="Verduras">Verduras</option>
                      <option value="Raízes e Tubérculos">Raízes e Tubérculos</option>
                    </optgroup>
                    <optgroup label="Carnes e Proteínas">
                      <option value="Carne Bovina">Carne Bovina</option>
                      <option value="Carne Suína">Carne Suína</option>
                      <option value="Aves (Frango/Peru)">Aves (Frango/Peru)</option>
                      <option value="Peixes e Frutos do Mar">Peixes e Frutos do Mar</option>
                      <option value="Ovos">Ovos</option>
                    </optgroup>
                    <optgroup label="Laticínios e Frios">
                      <option value="Leite">Leite</option>
                      <option value="Queijos">Queijos</option>
                      <option value="Iogurtes">Iogurtes</option>
                      <option value="Manteiga/Margarina">Manteiga/Margarina</option>
                      <option value="Embutidos (Presunto/Salame)">Embutidos (Presunto/Salame)</option>
                    </optgroup>
                    <optgroup label="Padaria e Confeitaria">
                      <option value="Pães">Pães</option>
                      <option value="Bolos e Tortas">Bolos e Tortas</option>
                      <option value="Biscoitos e Bolachas">Biscoitos e Bolachas</option>
                    </optgroup>
                    <optgroup label="Mercearia e Enlatados">
                      <option value="Óleos e Azeites">Óleos e Azeites</option>
                      <option value="Açúcar e Adoçantes">Açúcar e Adoçantes</option>
                      <option value="Café e Chás">Café e Chás</option>
                      <option value="Massas/Macarrão">Massas/Macarrão</option>
                      <option value="Molhos e Condimentos">Molhos e Condimentos</option>
                      <option value="Enlatados e Conservas">Enlatados e Conservas</option>
                    </optgroup>
                    <optgroup label="Bebidas">
                      <option value="Águas">Águas</option>
                      <option value="Sucos">Sucos</option>
                      <option value="Refrigerantes">Refrigerantes</option>
                      <option value="Bebidas Alcoólicas">Bebidas Alcoólicas</option>
                    </optgroup>
                    <optgroup label="Congelados e Industrializados">
                      <option value="Pratos Prontos">Pratos Prontos</option>
                      <option value="Sorvetes e Sobremesas">Sorvetes e Sobremesas</option>
                      <option value="Snacks e Salgadinhos">Snacks e Salgadinhos</option>
                    </optgroup>
                    <optgroup label="Outros">
                      <option value="Outros Alimentícios">Outros Alimentícios</option>
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#ddd' }}>Valor (R$) <span style={{ color: '#FF6B6B' }}>*</span></label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0,00"
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    className="w-full p-3 rounded border transition-all"
                    style={{ background: '#1a1a2e', color: '#fff', borderColor: 'rgba(255, 107, 107, 0.3)' }}
                    onFocus={(e) => { e.target.style.borderColor = '#FF6B6B'; e.target.style.background = 'rgba(255, 107, 107, 0.1)'; e.target.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.2)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 107, 107, 0.3)'; e.target.style.background = '#1a1a2e'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>
              <div className="mb-5">
                <label className="block text-sm font-semibold mb-2" style={{ color: '#ddd' }}>Data de Vencimento <span style={{ color: '#FF6B6B' }}>*</span></label>
                <input
                  type="date"
                  required
                  value={formData.dataVencimento}
                  onChange={(e) => setFormData({ ...formData, dataVencimento: e.target.value })}
                  className="w-full p-3 rounded border transition-all"
                  style={{ background: '#1a1a2e', color: '#fff', borderColor: 'rgba(255, 107, 107, 0.3)' }}
                  onFocus={(e) => { e.target.style.borderColor = '#FF6B6B'; e.target.style.background = 'rgba(255, 107, 107, 0.1)'; e.target.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.2)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 107, 107, 0.3)'; e.target.style.background = '#1a1a2e'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#ddd' }}>Descrição <span style={{ color: '#FF6B6B' }}>*</span></label>
                <textarea
                  required
                  placeholder="Detalhes do crédito ou débito..."
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  className="w-full p-3 rounded border transition-all resize-vertical"
                  style={{ background: '#1a1a2e', color: '#fff', borderColor: 'rgba(255, 107, 107, 0.3)', minHeight: '100px' }}
                  onFocus={(e) => { e.target.style.borderColor = '#FF6B6B'; e.target.style.background = 'rgba(255, 107, 107, 0.1)'; e.target.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.2)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 107, 107, 0.3)'; e.target.style.background = '#1a1a2e'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 justify-center mt-8">
              <button
                type="reset"
                className="flex-1 py-3 px-8 rounded font-semibold transition-all"
                style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#ddd', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'; }}
              >
                Limpar
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-8 rounded font-semibold transition-all text-white"
                style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)' }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(255, 107, 107, 0.4)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                Registrar e Notificar WhatsApp
              </button>
            </div>
          </form>
        </div>

        {/* Pessoas que Compraram */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-6 pb-3" style={{ borderBottom: '2px solid #FF6B6B' }}>
            <h2 className="text-2xl font-bold" style={{ color: '#FF6B6B', margin: 0 }}>👥 Pessoas que Compraram</h2>
          </div>
          {clientes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#aaa' }}>Nenhuma pessoa registrada ainda</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {clientes.map((cliente) => {
                const totalCompras = registros.filter(r => r.nome === cliente).length;
                const totalGasto = registros.filter(r => r.nome === cliente).reduce((sum, r) => sum + r.valor, 0);
                return (
                  <button
                    key={cliente}
                    onClick={() => aplicarFiltro(cliente)}
                    className="p-4 rounded-lg text-center cursor-pointer transition-all border-none"
                    style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(52, 211, 153, 0.3)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(52, 211, 153, 0.1)';
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      e.currentTarget.style.borderColor = '#34D399';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(52, 211, 153, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'rgba(52, 211, 153, 0.3)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👤</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34D399', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cliente}</div>
                    <div style={{ fontSize: '0.75rem', color: '#aaa', marginBottom: '4px' }}>{totalCompras} compra{totalCompras !== 1 ? 's' : ''}</div>
                    <div style={{ fontSize: '0.75rem', color: '#FF6B6B', fontWeight: 600 }}>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalGasto)}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Histórico de Lançamentos */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-6 pb-3" style={{ borderBottom: '2px solid #FF6B6B' }}>
            <h2 className="text-2xl font-bold" style={{ color: '#FF6B6B', margin: 0 }}>📜 Histórico de Lançamentos</h2>
            {filtroCliente && (
              <div
                onClick={limparFiltro}
                className="flex items-center gap-2 px-4 py-2 rounded-full cursor-pointer transition-all"
                style={{ background: '#FF6B6B', color: 'white', fontSize: '0.85rem' }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
              >
                <span>Filtrando: {filtroCliente}</span>
                <X size={14} />
              </div>
            )}
          </div>
          <div className="overflow-x-auto p-5 rounded-2xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 107, 107, 0.3)' }}>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Data</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Pessoa</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Categoria</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Valor</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Vencimento</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Ações</th>
                </tr>
              </thead>
              <tbody id="tabelaCorpo">
                {registrosFiltrados.map((registro) => (
                  <tr key={registro.id} style={{ borderBottom: '1px solid rgba(255, 107, 107, 0.1)' }}>
                    <td className="p-3" style={{ color: '#ddd' }}>{new Date(registro.dataRegistro).toLocaleDateString('pt-BR')}</td>
                    <td className="p-3">
                      <button
                        onClick={() => aplicarFiltro(registro.nome)}
                        style={{ background: 'none', border: 'none', color: '#34D399', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline', padding: 0 }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#10B981'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#34D399'; }}
                      >
                        {registro.nome}
                      </button>
                    </td>
                    <td className="p-3" style={{ color: '#ddd' }}>{registro.categoria}</td>
                    <td className="p-3" style={{ color: '#ddd' }}>
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(registro.valor)}
                    </td>
                    <td className="p-3" style={{ color: '#ddd' }}>{new Date(registro.dataVencimento).toLocaleDateString('pt-BR')}</td>
                    <td className="p-3">
                      <button
                        onClick={() => deletarRegistro(registro.id)}
                        className="p-2 rounded transition-all"
                        style={{ background: '#F44336', color: 'white', border: 'none', cursor: 'pointer' }}
                        onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.8'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Histórico de Mensagens */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-6 pb-3" style={{ borderBottom: '2px solid #FF6B6B' }}>
            <h2 className="text-2xl font-bold" style={{ color: '#FF6B6B', margin: 0 }}>💬 Histórico de Mensagens WhatsApp</h2>
          </div>
          <div className="overflow-x-auto p-5 rounded-2xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 107, 107, 0.3)' }}>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Data/Hora</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Destinatário</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>WhatsApp</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Mensagem</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#FF6B6B', borderBottom: '2px solid rgba(255, 107, 107, 0.3)' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {mensagensFiltradas.map((mensagem) => (
                  <tr key={mensagem.id} style={{ borderBottom: '1px solid rgba(255, 107, 107, 0.1)' }}>
                    <td className="p-3" style={{ color: '#ddd' }}>{new Date(mensagem.dataEnvio).toLocaleString('pt-BR')}</td>
                    <td className="p-3">
                      <button
                        onClick={() => aplicarFiltro(mensagem.nome)}
                        style={{ background: 'none', border: 'none', color: '#34D399', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline', padding: 0 }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#10B981'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#34D399'; }}
                      >
                        {mensagem.nome}
                      </button>
                    </td>
                    <td className="p-3" style={{ color: '#ddd' }}>{mensagem.whatsapp}</td>
                    <td className="p-3">
                      <div style={{ fontSize: '0.85rem', color: '#aaa', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={mensagem.texto}>
                        {mensagem.texto}
                      </div>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => deletarMensagem(mensagem.id)}
                        className="p-2 rounded transition-all"
                        style={{ background: '#F44336', color: 'white', border: 'none', cursor: 'pointer' }}
                        onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.8'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

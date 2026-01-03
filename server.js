const express = require('express');
const cors = require('cors');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do Supabase
const supabaseUrl = 'https://gjnaihdrxtpupvaqiskw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdqbmFpaGRyeHRwdXB2YXFpc2t3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwNzcyMDMsImV4cCI6MjA2ODY1MzIwM30.zXwdwfni8aiDj4eUT9SnrywVHNfJ5VAxOdP-9a98Ra0';
const supabase = createClient(supabaseUrl, supabaseKey);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Dados iniciais das parcelas (Notebook 2 - 21 parcelas)
const initialData = [
  { id: 1, mes: "Janeiro/26", pago: false },
  { id: 2, mes: "Fevereiro/26", pago: false },
  { id: 3, mes: "Março/26", pago: false },
  { id: 4, mes: "Abril/26", pago: false },
  { id: 5, mes: "Maio/26", pago: false },
  { id: 6, mes: "Junho/26", pago: false },
  { id: 7, mes: "Julho/26", pago: false },
  { id: 8, mes: "Agosto/26", pago: false },
  { id: 9, mes: "Setembro/26", pago: false },
  { id: 10, mes: "Outubro/26", pago: false },
  { id: 11, mes: "Novembro/26", pago: false },
  { id: 12, mes: "Dezembro/26", pago: false },
  { id: 13, mes: "Janeiro/27", pago: false },
  { id: 14, mes: "Fevereiro/27", pago: false },
  { id: 15, mes: "Março/27", pago: false },
  { id: 16, mes: "Abril/27", pago: false },
  { id: 17, mes: "Maio/27", pago: false },
  { id: 18, mes: "Junho/27", pago: false },
  { id: 19, mes: "Julho/27", pago: false },
  { id: 20, mes: "Agosto/27", pago: false },
  { id: 21, mes: "Setembro/27", pago: false }
];

// Usando a tabela 'parcelas2' para o Notebook 2
const TABLE_NAME = 'parcelas2';

async function initializeData() {
  try {
    const { data: existingData, error: selectError } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .limit(1);

    if (selectError) {
      console.error('Erro ao verificar dados existentes (tabela pode não existir):', selectError);
      return;
    }

    if (!existingData || existingData.length === 0) {
      await supabase.from(TABLE_NAME).insert(initialData);
      console.log('Dados iniciais inseridos no Notebook 2');
    }
  } catch (error) {
    console.error('Erro na inicialização:', error);
  }
}

app.get('/api/parcelas', async (req, res) => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').order('id', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ parcelas: data });
});

app.post('/api/parcelas/:id/toggle', async (req, res) => {
  const parcelaId = parseInt(req.params.id);
  const { data: current } = await supabase.from(TABLE_NAME).select('*').eq('id', parcelaId).single();
  const { data, error } = await supabase.from(TABLE_NAME).update({ pago: !current.pago }).eq('id', parcelaId).select().single();
  res.json({ success: true, parcela: data });
});

app.post('/api/parcelas/reset', async (req, res) => {
  await supabase.from(TABLE_NAME).delete().neq('id', 0);
  await supabase.from(TABLE_NAME).insert(initialData);
  res.json({ success: true });
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

initializeData().then(() => {
  app.listen(PORT, '0.0.0.0', () => console.log(`Notebook 2 rodando na porta ${PORT}`));
});

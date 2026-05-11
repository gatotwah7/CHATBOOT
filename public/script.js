const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitBtn = form.querySelector('button[type="submit"]');
const themeToggle = document.getElementById('theme-toggle');

// Variabel untuk menyimpan riwayat percakapan
let conversation = [];

// Logika Dark Mode
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-theme');
  const isDark = document.body.classList.contains('dark-theme');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
});

// Cek preferensi tema saat halaman dimuat
if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark-theme');
  themeToggle.textContent = '☀️ Light Mode';
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Tambahkan pesan user ke UI & bersihkan input
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Simpan ke dalam state percakapan agar AI punya konteks
  conversation.push({ role: 'user', text: userMessage });

  // 3. Tampilkan pesan bot sementara ("Thinking...") & nonaktifkan tombol
  const botMessageElement = appendMessage('bot', 'Thinking...');
  submitBtn.disabled = true;

  try {
    // 4. Lakukan Fetch ke endpoint backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) throw new Error('Failed to connect to server');

    const data = await response.json();

    if (data.result) {
      // 5. Update teks "Thinking..." dengan respon asli
      botMessageElement.innerHTML = marked.parse(data.result);
      // Simpan respon AI ke riwayat agar percakapan berkelanjutan
      conversation.push({ role: 'model', text: data.result });
    } else {
      botMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    botMessageElement.textContent = 'Failed to get response from server.';
  } finally {
    // Aktifkan kembali tombol setelah proses selesai
    submitBtn.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  // Gunakan marked jika dari bot untuk merender format administrasi dengan rapi
  if (sender === 'bot' && text !== 'Thinking...') {
    msg.innerHTML = marked.parse(text);
  } else {
    msg.textContent = text;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Mengembalikan elemen agar bisa diubah isinya nanti
}

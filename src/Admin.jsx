import React, { useState, useEffect } from 'react'

export function Login({ onLogin }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    // Senha padrão para sua administração local
    if (password === 'admin123') {
      onLogin()
    } else {
      setError('Senha incorreta! Tente novamente.')
    }
  }

  return (
    <div className="login-container glass-card">
      <h2>Acesso Administrativo</h2>
      <p>Área restrita ao Designer LauriJR</p>
      <form onSubmit={handleSubmit}>
        <input 
          type="password" 
          placeholder="Sua senha secreta" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" className="button-primary">Entrar no Painel</button>
      </form>

      <style>{`
        .login-container {
          max-width: 400px;
          margin: 100px auto;
          text-align: center;
          padding: 3rem;
        }
        form { display: flex; flex-direction: column; gap: 1.5rem; margin-top: 2rem; }
        input { 
          background: rgba(255, 255, 255, 0.05); 
          border: 1px solid rgba(255, 255, 255, 0.1); 
          padding: 1rem; border-radius: 10px; color: white;
        }
        .error { color: #ff0055; font-size: 0.9rem; }
      `}</style>
    </div>
  )
}

export function AdminPanel({ onLogout, data, onUpdate }) {
  const [profile, setProfile] = useState(data.profile || {
    username: "designer_laurijr",
    bio: "",
    profilePic: "",
    whatsapp: "5583998198837"
  })
  const [services, setServices] = useState(data.services)
  const [images, setImages] = useState(data.images || [])
  const [instagramFeed, setInstagramFeed] = useState(data.instagramFeed || [])

  const handleUpdate = () => {
    onUpdate({ profile, services, instagramFeed, images })
    alert('Site atualizado com sucesso! Reinicie a página para ver as mudanças.')
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImages([...images, { url: reader.result, title: file.name }])
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="admin-panel content">
      <nav className="glass-navbar">
        <div className="logo">LAURIJR ADMIN</div>
        <button onClick={onLogout} className="button-secondary">Sair</button>
      </nav>

      <main className="admin-main">
        <section className="admin-section glass-card">
          <h3>Seu Perfil Profissional</h3>
          <div className="admin-item-form">
            <input 
              placeholder="Sua Foto (URL)"
              value={profile.profilePic} 
              onChange={(e) => setProfile({...profile, profilePic: e.target.value})}
            />
            <textarea 
              placeholder="Sua Bio/Apresentação"
              value={profile.bio} 
              onChange={(e) => setProfile({...profile, bio: e.target.value})}
              style={{ height: '100px' }}
            />
            <input 
              placeholder="Seu WhatsApp (Somente números com DDD)"
              value={profile.whatsapp} 
              onChange={(e) => setProfile({...profile, whatsapp: e.target.value})}
            />
          </div>
        </section>

        <section className="admin-section glass-card">
          <h3>Gestão de Serviços Profissionais</h3>
          {services.map((s, i) => (
            <div key={i} className="admin-item-form professional-fields">
              <input 
                placeholder="Título do Serviço"
                value={s.title} 
                onChange={(e) => {
                  const n = [...services]; n[i].title = e.target.value; setServices(n)
                }}
              />
              <textarea 
                placeholder="Descrição"
                value={s.desc} 
                onChange={(e) => {
                  const n = [...services]; n[i].desc = e.target.value; setServices(n)
                }}
              />
              <input 
                placeholder="Preço (Ex: Sob Consulta)"
                value={s.price || ''} 
                onChange={(e) => {
                  const n = [...services]; n[i].price = e.target.value; setServices(n)
                }}
              />
            </div>
          ))}
        </section>

        <section className="admin-section glass-card">
          <h3>Galeria: Enviar Imagens Reais</h3>
          <p>Envie artes, logos ou banners direto do seu computador.</p>
          <div className="upload-area">
            <input type="file" onChange={handleImageUpload} accept="image/*" />
          </div>
          <div className="image-previews">
            {images.map((img, i) => (
              <div key={i} className="preview-item">
                <img src={img.url} alt="upload" />
                <button onClick={() => setImages(images.filter((_, idx) => idx !== i))}>Remover</button>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-section glass-card">
          <h3>Portfólio: Feed Instagram (Destaques)</h3>
          {instagramFeed.map((post, i) => (
            <div key={i} className="admin-item-form professional-fields">
              <input 
                placeholder="Link da imagem (URL)"
                value={post.url} 
                onChange={(e) => {
                  const n = [...instagramFeed]; n[i].url = e.target.value; setInstagramFeed(n)
                }}
              />
              <input 
                placeholder="Link do Instagram (Permalink)"
                value={post.link} 
                onChange={(e) => {
                  const n = [...instagramFeed]; n[i].link = e.target.value; setInstagramFeed(n)
                }}
              />
            </div>
          ))}
        </section>

        <div className="admin-actions">
          <button onClick={handleUpdate} className="button-primary">Publicar Mudanças no Site</button>
        </div>
      </main>

      <style>{`
        .admin-main { padding: 120px 2rem; max-width: 1000px; margin: 0 auto; }
        .admin-section { margin-bottom: 2rem; padding: 2rem; }
        .admin-section h3 { margin-bottom: 1.5rem; color: var(--accent-color); font-size: 1.2rem; }
        .professional-fields { border-left: 4px solid var(--accent-color); padding-left: 1.5rem; }
        .admin-item-form { display: flex; flex-direction: column; gap: 0.8rem; margin-bottom: 2rem; }
        .upload-area { margin: 1rem 0; padding: 2rem; border: 2px dashed rgba(255,255,255,0.1); border-radius: 15px; text-align: center; }
        .image-previews { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 1rem; }
        .preview-item { position: relative; }
        .preview-item img { width: 100%; border-radius: 10px; }
        .preview-item button { position: absolute; top: -5px; right: -5px; background: red; color: white; border: none; border-radius: 50%; width: 20px; height: 20px; font-size: 10px; cursor: pointer; }
        input, textarea { 
          background: rgba(255, 255, 255, 0.05); 
          border: 1px solid rgba(255, 255, 255, 0.1); 
          padding: 1rem; color: white; border-radius: 8px; font-family: inherit;
        }
        .admin-actions { text-align: center; margin-top: 3rem; margin-bottom: 100px; }
      `}</style>
    </div>
  )
}

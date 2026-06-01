import { useState } from 'react';

interface FieldState {
  value: string;
  error: boolean;
}

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [nombre, setNombre] = useState<FieldState>({ value: '', error: false });
  const [email, setEmail] = useState<FieldState>({ value: '', error: false });
  const [empresa, setEmpresa] = useState('');
  const [mensaje, setMensaje] = useState<FieldState>({ value: '', error: false });

  const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nombreErr = !nombre.value.trim();
    const emailErr = !email.value.trim() || !validateEmail(email.value.trim());
    const mensajeErr = !mensaje.value.trim();

    setNombre((s) => ({ ...s, error: nombreErr }));
    setEmail((s) => ({ ...s, error: emailErr }));
    setMensaje((s) => ({ ...s, error: mensajeErr }));

    if (nombreErr || emailErr || mensajeErr) return;

    setLoading(true);
    setServerError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.value.trim(),
          email: email.value.trim(),
          empresa: empresa.trim(),
          mensaje: mensaje.value.trim(),
        }),
      });

      if (!res.ok) throw new Error('server');
      setSubmitted(true);
    } catch {
      setServerError('Ocurrió un error al enviar el mensaje. Por favor intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="form-ok show">
        <div className="mk">✓</div>
        <h3>Gracias</h3>
        <p>Hemos recibido tu mensaje. Nuestro equipo te contactará a la brevedad.</p>
      </div>
    );
  }

  return (
    <form className="contact-form form" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className={`field${nombre.error ? ' err' : ''}`} data-required>
          <label htmlFor="f-nombre">Nombre</label>
          <input
            id="f-nombre"
            name="nombre"
            type="text"
            placeholder="Tu nombre"
            value={nombre.value}
            onChange={(e) => setNombre({ value: e.target.value, error: false })}
          />
          <small>Ingresa tu nombre.</small>
        </div>
        <div className={`field${email.error ? ' err' : ''}`} data-required>
          <label htmlFor="f-email">Correo</label>
          <input
            id="f-email"
            name="email"
            type="email"
            placeholder="tu@correo.com"
            value={email.value}
            onChange={(e) => setEmail({ value: e.target.value, error: false })}
          />
          <small>Ingresa un correo válido.</small>
        </div>
      </div>
      <div className="field">
        <label htmlFor="f-empresa">Empresa</label>
        <input
          id="f-empresa"
          name="empresa"
          type="text"
          placeholder="Nombre de tu empresa (opcional)"
          value={empresa}
          onChange={(e) => setEmpresa(e.target.value)}
        />
      </div>
      <div className={`field${mensaje.error ? ' err' : ''}`} data-required>
        <label htmlFor="f-mensaje">Mensaje</label>
        <textarea
          id="f-mensaje"
          name="mensaje"
          rows={3}
          placeholder="Cuéntanos sobre tu proyecto"
          value={mensaje.value}
          onChange={(e) => setMensaje({ value: e.target.value, error: false })}
        />
        <small>Escribe tu mensaje.</small>
      </div>
      {serverError && <p className="form-server-error">{serverError}</p>}
      <button type="submit" className="btn on-dark" disabled={loading}>
        {loading ? 'Enviando…' : <>Enviar mensaje <span className="arr">→</span></>}
      </button>
    </form>
  );
}

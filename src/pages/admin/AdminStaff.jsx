import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import api, { getApiError } from '../../api/client';

export function AdminStaff() {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [createdWaiter, setCreatedWaiter] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setCreatedWaiter(null);
    try {
      const { data } = await api.post('/auth/waiters', {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password
      });
      setCreatedWaiter(data.data);
      setValues({ name: '', email: '', password: '' });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <span className="admin-kicker">STAFF ACCESS</span>
          <h1>Waiter accounts</h1>
          <p>Create login credentials for waiters. Waiters can take orders and complete active orders only.</p>
        </div>
      </div>

      {error && <div className="admin-alert error" role="alert">{error}</div>}
      {createdWaiter && (
        <div className="admin-alert success" role="status">
          Waiter account created for {createdWaiter.name} ({createdWaiter.email}).
        </div>
      )}

      <form className="admin-panel admin-product-form" onSubmit={handleSubmit} style={{ maxWidth: '520px' }}>
        <div className="admin-form-heading">
          <div>
            <span className="admin-kicker">NEW ACCOUNT</span>
            <h2>Create waiter login</h2>
          </div>
          <UserPlus size={20} />
        </div>
        <label>
          Name
          <input
            required
            maxLength="120"
            autoComplete="name"
            value={values.name}
            onChange={(event) => setValues({ ...values, name: event.target.value })}
          />
        </label>
        <label>
          Email
          <input
            required
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => setValues({ ...values, email: event.target.value })}
          />
        </label>
        <label>
          Temporary password
          <input
            required
            type="password"
            minLength="12"
            autoComplete="new-password"
            value={values.password}
            onChange={(event) => setValues({ ...values, password: event.target.value })}
          />
        </label>
        <div className="admin-form-actions">
          <button className="admin-primary-btn" disabled={saving}>
            {saving ? 'Creating…' : 'Create waiter account'}
          </button>
        </div>
      </form>
    </section>
  );
}

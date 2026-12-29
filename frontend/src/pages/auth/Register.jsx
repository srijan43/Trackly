import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../../store/slices/authSlice';
import AuthLayout from '../../layouts/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [validationErrors, setValidationErrors] = useState({});

  const handleRegister = async (e) => {
    e.preventDefault();
    setValidationErrors({});

    const newErrors = {};
    if (!formData.username) newErrors.username = 'Username is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    setValidationErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const result = await dispatch(register(formData));
      if (register.fulfilled.match(result)) {
        navigate('/');
      }
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Start a project, or join one you are added to"
    >
      <form onSubmit={handleRegister} className="space-y-5">
        {error && (
          <div className="p-3 text-sm font-medium text-garnet-ink bg-garnet-soft border border-garnet/30 rounded-lg">
            {error}
          </div>
        )}
        <Input
          label="Username"
          type="text"
          placeholder="johndoe"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          error={validationErrors.username}
          autoComplete="username"
        />

        <Input
          label="Email"
          type="email"
          placeholder="name@company.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          error={validationErrors.email}
          autoComplete="email"
        />

        <Input
          label="Password"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          error={validationErrors.password}
          autoComplete="new-password"
        />

        <p className="text-sm text-ink-3">At least 6 characters</p>

        <Button
          type="submit"
          variant="primary"
          className="w-full" size="lg"
          loading={loading}
        >
          Create account
        </Button>

        <p className="text-center text-sm font-medium text-ink-2 pt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-lagoon-ink font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;

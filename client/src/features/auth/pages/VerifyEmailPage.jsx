import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { useVerifyEmailMutation } from '../api/authApi';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [verifyEmail] = useVerifyEmailMutation();
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    verifyEmail({ token })
      .unwrap()
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token, verifyEmail]);

  return (
    <AuthLayout title="Email Verification">
      <div className="space-y-4 text-center text-sm">
        {status === 'verifying' && <p className="text-muted-foreground">Verifying your email...</p>}
        {status === 'success' && (
          <p className="text-emerald-600 dark:text-emerald-400">Your email has been verified!</p>
        )}
        {status === 'error' && (
          <p className="text-destructive">Verification link is invalid or expired.</p>
        )}
        <Link to="/dashboard" className="inline-block font-medium text-primary hover:underline">
          Go to Dashboard
        </Link>
      </div>
    </AuthLayout>
  );
}

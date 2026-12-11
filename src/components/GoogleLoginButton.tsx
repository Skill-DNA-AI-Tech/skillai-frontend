import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuthApiBaseUrl } from '../lib/api';
import { AlertCircle, Loader2 } from 'lucide-react';

interface GoogleLoginButtonProps {
  onSuccess?: (user: any) => void;
  onFailure?: (error: string) => void;
  clientId?: string;
}

let googleSdkPromise: Promise<void> | null = null;

const resetGoogleSdkPromise = () => {
  googleSdkPromise = null;
};

const loadGoogleSdk = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (googleSdkPromise) return googleSdkPromise;
  googleSdkPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-identity-services]');
    if (existing) {
      existing.addEventListener('load', () => window.google?.accounts?.id ? resolve() : reject(new Error('Google SDK loaded without the Identity Services API.')));
      existing.addEventListener('error', () => reject(new Error('Unable to load Google sign-in.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentityServices = 'true';
    script.onload = () => window.google?.accounts?.id ? resolve() : reject(new Error('Google SDK loaded without the Identity Services API.'));
    script.onerror = () => reject(new Error('Unable to load Google sign-in. Check your connection and try again.'));
    document.head.appendChild(script);
  });
  return googleSdkPromise;
};

export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({ onSuccess, onFailure, clientId }) => {
  const { login } = useAuth();
  const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || clientId || '').trim();
  const buttonRef = useRef<HTMLDivElement>(null);
  const loginInFlight = useRef(false);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [retryAvailable, setRetryAvailable] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(googleClientId ? 'loading' : 'error');
  const [error, setError] = useState<string | null>(googleClientId ? null : 'Google sign-in is not configured for this deployment.');

  const reportFailure = useCallback((message: string) => {
    setStatus('error');
    setError(message);
    onFailure?.(message);
  }, [onFailure]);

  const handleCredentialResponse = useCallback(async (response: any) => {
    if (loginInFlight.current) return;
    loginInFlight.current = true;
    setError(null);
    const idToken = response?.credential;
    if (!idToken) {
      loginInFlight.current = false;
      reportFailure('Google did not return an ID token. Please try again.');
      return;
    }
    try {
      const res = await fetch(`${getAuthApiBaseUrl()}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_token: idToken }),
      });
      if (!res.ok) {
        let message = 'Google sign-in was rejected by the authentication server.';
        try {
          const data = await res.json();
          message = data.detail || data.message || message;
        } catch { /* preserve safe generic message */ }
        throw new Error(message);
      }
      const data = await res.json();
      const user = data.user || {};
      const accessToken = data.access_token || data.token;
      if (!accessToken || !user.id || !user.email || !user.role) throw new Error('Google sign-in returned an incomplete authentication response.');
      login({ _id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl }, accessToken, data.refreshToken || data.refresh_token);
      onSuccess?.(user);
    } catch (err: any) {
      reportFailure(err?.message || 'Google sign-in failed. Please try again.');
    } finally {
      loginInFlight.current = false;
    }
  }, [login, onSuccess, reportFailure]);

  useEffect(() => {
    if (!googleClientId) return;
    let active = true;
    loadGoogleSdk().then(() => {
      if (!active || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      buttonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard', theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'rectangular',
        width: Math.max(buttonRef.current.clientWidth || 320, 220),
      });
      setRetryAvailable(false);
      setStatus('ready');
    }).catch((err: any) => {
      resetGoogleSdkPromise();
      if (active) {
        setRetryAvailable(true);
        reportFailure(err?.message || 'Unable to initialize Google sign-in.');
      }
    });
    return () => { active = false; };
  }, [googleClientId, handleCredentialResponse, reportFailure, retryAttempt]);

  const retryInitialization = () => {
    resetGoogleSdkPromise();
    setRetryAvailable(false);
    setError(null);
    setStatus('loading');
    setRetryAttempt((attempt) => attempt + 1);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {error && <div role="alert" className="w-full mb-3 flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-lg text-sm"><AlertCircle className="w-4 h-4 shrink-0" /><span>{error}</span></div>}
      {status === 'loading' && <div className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-300"><Loader2 className="h-4 w-4 animate-spin" />Loading Google sign-in…</div>}
      {retryAvailable && <button type="button" onClick={retryInitialization} className="mb-3 text-sm font-semibold text-blue-300 hover:text-blue-100">Try Google sign-in again</button>}
      <div ref={buttonRef} id="googleBtnParent" aria-hidden={status !== 'ready'} className={status === 'ready' ? 'w-full min-h-[44px] flex justify-center items-center bg-slate-900 border border-slate-700 rounded-lg overflow-hidden' : 'hidden'} />
    </div>
  );
};

declare global {
  interface Window { google: any; }
}

'use client';

import Link from 'next/link';
import { useSupabase } from './SupabaseProvider';
import { supabase } from '@/lib/supabase';

export function Header() {
  const { user } = useSupabase();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <header className="bg-[#111111] border-b border-[#1a1a1a] px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <img 
            src="/logo.png" 
            alt="StudyTube Logo" 
            className="w-8 h-8 rounded-lg"
          />
          <span className="text-xl font-bold text-[#ffffff]">StudyTube</span>
        </Link>

        <div className="flex items-center space-x-4">
          {user ? (
            <>
                              <span className="text-sm text-[#cccccc]">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="btn-secondary text-sm"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link href="/login" className="btn-primary text-sm">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
} 
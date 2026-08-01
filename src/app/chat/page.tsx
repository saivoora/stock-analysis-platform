'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Send, Users, Activity } from 'lucide-react';

interface ChatMessage {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles?: {
    display_name: string;
    avatar_url?: string;
  };
}

export default function GlobalChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    // 1. Fetch initial messages
    const fetchMessages = async () => {
      // NOTE: In production, filter by room_id (e.g. global room).
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*, profiles(display_name, avatar_url)')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching messages:', error);
        setError('Requires Supabase credentials in .env.local to load live chat.');
      } else {
        setMessages((data || []).reverse());
      }
      setLoading(false);
    };

    fetchMessages();

    // 2. Subscribe to realtime inserts
    const channel = supabase
      .channel('global-chat')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        async (payload) => {
          // Fetch user profile for new message
          const { data: profileData } = await supabase
            .from('profiles')
            .select('display_name, avatar_url')
            .eq('id', payload.new.user_id)
            .single();

          const newMessage: ChatMessage = {
            ...payload.new as ChatMessage,
            profiles: profileData || { display_name: 'Unknown User' }
          };

          setMessages(prev => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  useEffect(() => {
    // Scroll to bottom on new message
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      alert("You must be logged in to send messages.");
      return;
    }

    const newMessageTemp = input.trim();
    setInput('');

    const { error } = await supabase.from('chat_messages').insert({
      content: newMessageTemp,
      user_id: userData.user.id,
      // room_id: global_room_id -- assume handled by DB schema defaults or insert
    });

    if (error) {
      console.error('Send error:', error);
      alert("Error sending message.");
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] bg-[#0b0f19]">
      <div className="flex-none p-6 border-b border-slate-800 bg-[#0f172a] shadow-sm z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
              <Activity size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Global Trading Floor</h1>
              <p className="text-xs text-slate-400">Live discussion about overall market trends.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-400 bg-slate-900 px-3 py-1.5 border border-slate-800 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Live Connect
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full flex flex-col gap-4">
        {loading ? (
          <div className="text-slate-400 flex justify-center py-10">Loading messages...</div>
        ) : error ? (
          <div className="text-amber-400 bg-amber-950/30 p-4 border border-amber-900 rounded-lg text-center font-mono text-sm max-w-lg mx-auto mt-10">
            {error}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-slate-500 text-center py-10 italic">No messages yet. Be the first to start the discussion!</div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex gap-4">
              <div className="flex-none w-10 h-10 rounded-full bg-slate-800 border items-center justify-center flex border-slate-700 text-slate-400 font-bold uppercase overflow-hidden">
                {msg.profiles?.avatar_url ? (
                  <img src={msg.profiles.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  msg.profiles?.display_name?.charAt(0) || 'U'
                )}
              </div>
              <div className="flex flex-col flex-1 max-w-3xl">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-bold text-sm text-indigo-400">{msg.profiles?.display_name || 'Anonymous User'}</span>
                  <span className="text-[10px] text-slate-500">{new Date(msg.created_at).toLocaleTimeString()}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 text-slate-200 p-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed shadow-sm">
                  {msg.content}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Box */}
      <div className="flex-none p-6 border-t border-slate-800 bg-[#0f172a]">
        <div className="max-w-5xl mx-auto">
          <form onSubmit={sendMessage} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Share your thoughts on the market..."
              className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl py-3 pl-4 pr-12 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="absolute right-2 p-2 bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
          <p className="text-center text-[10px] text-slate-500 mt-2">
            Please be respectful. Financial advice provided by users may be inaccurate.
          </p>
        </div>
      </div>
    </div>
  );
}

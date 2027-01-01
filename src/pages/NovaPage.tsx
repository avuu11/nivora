import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExternalLink, MessageSquarePlus, Send, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../shared/constants.ts';
import type { ChatMessageRecord, ConversationSummary } from '../types.ts';

const SUGGESTED_QUESTIONS = [
  'What scholarships could I explore?',
  'Which schemes are available in Karnataka?',
  'What government support is available for entrepreneurs?',
  'What documents do I need for PM-KISAN?',
  'How do I apply for Ayushman Bharat PM-JAY?',
  'Can you explain Sukanya Samriddhi Yojana?',
];

export function NovaPage() {
  const { firebaseUser, language, setLanguage, strings } = useNivora();
  const [searchParams] = useSearchParams();
  const focusSlug = searchParams.get('focus');

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!firebaseUser) {
      setConversations([]);
      return;
    }
    api
      .get('/conversations')
      .then(({ data }) => setConversations(data.conversations ?? []))
      .catch(() => {});
  }, [firebaseUser]);

  useEffect(() => {
    if (focusSlug && messages.length === 0) {
      setInput(`Can you explain the scheme "${focusSlug.replaceAll('-', ' ')}", who is eligible, and which documents I should prepare?`);
    }
  }, [focusSlug, messages.length]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const loadConversation = async (id: number) => {
    try {
      const { data } = await api.get(`/conversations/${id}`);
      setActiveConvId(id);
      setMessages(data.messages ?? []);
      setError(null);
    } catch {
      setError('Could not load this conversation.');
    }
  };

  const deleteConversation = async (id: number) => {
    try {
      await api.delete(`/conversations/${id}`);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConvId === id) {
        setActiveConvId(null);
        setMessages([]);
      }
    } catch {
      setError('Could not delete conversation.');
    }
  };

  const startNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
    setError(null);
  };

  const sendMessage = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || sending) return;

    setError(null);
    setInput('');
    const nextHistory: ChatMessageRecord[] = [
      ...messages,
      { role: 'user', content: prompt },
    ];
    setMessages(nextHistory);
    setSending(true);

    try {
      const { data } = await api.post('/nova/chat', {
        message: prompt,
        conversationId: activeConvId,
        language,
        focusSlug,
        history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          references: data.references ?? [],
        },
      ]);

      if (data.conversationId && !activeConvId) {
        setActiveConvId(data.conversationId);
        if (firebaseUser) {
          api.get('/conversations').then((r) => setConversations(r.data.conversations ?? [])).catch(() => {});
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'NOVA could not respond right now. Please try again.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-nivora-hero min-h-[calc(100vh-4.5rem)]">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-12">
        {/* Conversation History Sidebar */}
        <aside className="lg:col-span-3 flex flex-col rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC]/92 p-4 h-fit lg:min-h-[76vh]">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5C9D9]">
            <h2 className="font-display text-sm font-semibold text-[#30213D]">NOVA Conversations</h2>
            <button
              type="button"
              onClick={startNewChat}
              aria-label="New conversation"
              className="rounded-lg p-1.5 text-[#30213D] hover:bg-[#E9DDF3]"
            >
              <MessageSquarePlus className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3">
            <label className="text-[11px] font-medium text-[#30213D]/60">Response language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="mt-1 w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-2.5 py-2 text-xs text-[#30213D]"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} ({l.label})
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 flex-1 space-y-1.5 overflow-y-auto max-h-64 lg:max-h-none">
            {firebaseUser ? (
              conversations.length > 0 ? (
                conversations.map((c) => (
                  <div
                    key={c.id}
                    className={`group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${
                      activeConvId === c.id
                        ? 'bg-[#E9DDF3] font-semibold text-[#30213D]'
                        : 'text-[#30213D]/75 hover:bg-[#F8E6EF]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => loadConversation(c.id)}
                      className="flex-1 truncate text-left"
                    >
                      {c.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteConversation(c.id)}
                      aria-label="Delete conversation"
                      className="opacity-0 group-hover:opacity-100 text-[#A66F91] hover:text-[#30213D] transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="px-2 py-4 text-xs text-[#30213D]/55">
                  Your saved conversations will appear here.
                </p>
              )
            ) : (
              <div className="rounded-xl bg-[#F8E6EF]/65 p-3 text-xs leading-relaxed text-[#30213D]/75">
                <p>Sign in to save your NOVA conversation history across sessions.</p>
                <Link
                  to="/login"
                  state={{ from: '/nova' }}
                  className="mt-2 inline-block font-semibold text-[#30213D] underline underline-offset-4 decoration-[#A66F91]"
                >
                  Sign in to NIVORA
                </Link>
              </div>
            )}
          </div>
        </aside>

        {/* Main Chat Surface */}
        <section className="lg:col-span-9 flex flex-col rounded-2xl border border-[#E5C9D9] bg-[#E9DDF3]/45 overflow-hidden min-h-[76vh]">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 border-b border-[#E5C9D9] bg-[#FFF9FC]/88 px-6 py-4 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 shrink-0 rounded-full bg-nivora-plum flex items-center justify-center text-[#FFF9FC] font-display text-xs font-semibold">
                N
              </div>
              <div>
                <h1 className="font-display text-base font-semibold text-[#30213D]">
                  NOVA · AI Opportunity Companion
                </h1>
                <p className="text-[11px] text-[#30213D]/60">
                  Grounded in indexed scheme records · Always verify official portals
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={startNewChat}
              className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-1.5 text-xs font-medium text-[#30213D] hover:bg-[#F8E6EF]"
            >
              Clear chat
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-8">
            {messages.length === 0 ? (
              <div className="mx-auto max-w-2xl py-8 text-center">
                <p className="font-serif-accent text-3xl italic text-[#30213D] leading-snug">
                  “{strings.nova.greeting}”
                </p>
                <p className="mt-3 text-xs text-[#30213D]/65">{strings.nova.disclaimer}</p>
                <div className="mt-8 grid gap-2.5 sm:grid-cols-2 text-left">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-xl border border-[#E5C9D9] bg-[#FFF9FC]/92 px-4 py-3 text-xs font-medium text-[#30213D] transition-colors hover:border-[#A66F91] hover:bg-[#FFF9FC]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-2xl rounded-2xl px-5 py-4 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#30213D] text-[#FFF9FC]'
                        : 'border border-[#E5C9D9] bg-[#FFF9FC] text-[#30213D]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.role === 'assistant' && msg.references && msg.references.length > 0 && (
                      <div className="mt-4 border-t border-[#E5C9D9]/80 pt-3">
                        <p className="text-[11px] font-semibold text-[#A66F91]">
                          Referenced indexed records
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                          {msg.references.map((ref) => (
                            <span key={ref.slug} className="inline-flex items-center gap-1.5">
                              <Link
                                to={`/schemes/${ref.slug}`}
                                className="font-medium text-[#30213D] underline decoration-[#C9B8D8] underline-offset-4 hover:text-[#A66F91]"
                              >
                                {ref.name}
                              </Link>
                              <a
                                href={ref.officialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Official link for ${ref.name}`}
                                className="text-[#A66F91] hover:text-[#30213D]"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC] px-5 py-3.5 text-xs text-[#A66F91]">
                  Retrieving indexed scheme records and composing guidance…
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-[#A66F91]/50 bg-[#F8E6EF] px-4 py-3 text-xs text-[#30213D]">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Floating Input Panel */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-[#E5C9D9] bg-[#FFF9FC]/92 p-4 backdrop-blur-sm"
          >
            <div className="flex items-end gap-3">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={strings.nova.placeholder}
                className="flex-1 resize-none rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-4 py-3 text-sm text-[#30213D] placeholder:text-[#30213D]/45 focus:border-[#A66F91] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#30213D] px-5 font-display text-sm font-semibold text-[#FFF9FC] transition-colors hover:bg-[#4B375D] disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

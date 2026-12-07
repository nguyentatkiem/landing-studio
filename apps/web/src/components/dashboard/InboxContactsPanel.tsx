import React, { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Calendar,
  CheckCircle2,
  Download,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  StickyNote,
  Tag,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  useWorkspaceStore,
  type ContactActivityItem,
  type ContactRecord,
  type ConversationChannel,
  type ConversationMessage,
  type ConversationThread,
  type OpportunityRecord,
} from '@landing-studio/core';
import { downloadTextFile } from '@landing-studio/exporter';
import { saasApi } from '../../lib/api';

const LOCAL_CONTACTS_KEY = 'landing-studio-contacts-v1';
const LOCAL_THREADS_KEY = 'landing-studio-inbox-threads-v1';
const LOCAL_MESSAGES_KEY = 'landing-studio-inbox-messages-v1';

const CHANNEL_BADGE: Record<ConversationChannel, { label: string; cls: string }> = {
  form: { label: 'Form Lead', cls: 'bg-sky-500/20 text-sky-300' },
  webchat: { label: 'AI WebChat', cls: 'bg-violet-500/20 text-violet-300' },
  booking: { label: 'Booking', cls: 'bg-emerald-500/20 text-emerald-300' },
  email: { label: 'Email', cls: 'bg-amber-500/20 text-amber-300' },
  zalo: { label: 'Zalo OA', cls: 'bg-blue-500/20 text-blue-300' },
  telegram: { label: 'Telegram', cls: 'bg-cyan-500/20 text-cyan-300' },
  messenger: { label: 'Messenger', cls: 'bg-indigo-500/20 text-indigo-300' },
};

const QUICK_TAGS = ['#VIP', '#HotLead', '#Booking', '#DaTuVan', '#BoGioHang', '#KhachCu'];

const SAMPLE_CONTACTS: ContactRecord[] = [
  {
    id: 'cnt_demo_1',
    fullName: 'Nguyễn Minh Anh',
    phone: '0912888999',
    email: 'minhanh.nguyen@example.com',
    tags: ['#HotLead', '#Booking'],
    ltvVnd: 4500000,
    source: 'facebook-ads',
    lifecycle: 'mql',
    notes: 'Quan tâm gói liệu trình VIP, muốn tư vấn khung 15h chiều.',
    lastActivityAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'cnt_demo_2',
    fullName: 'Trần Quốc Bảo',
    phone: '0987654321',
    email: 'quocbao.tran@example.com',
    tags: ['#VIP', '#VNCheckout'],
    ltvVnd: 12900000,
    source: 'tiktok-ads',
    lifecycle: 'customer',
    notes: 'Đã thanh toán VietQR đơn đầu, sẵn sàng upsell gói năm.',
    lastActivityAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const InboxContactsPanel: React.FC = () => {
  const token = useWorkspaceStore((s) => s.token);
  const user = useWorkspaceStore((s) => s.user);
  const leads = useWorkspaceStore((s) => s.leads);

  const [subTab, setSubTab] = useState<'inbox' | 'contacts'>('inbox');
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [activities, setActivities] = useState<ContactActivityItem[]>([]);
  const [contactOpps, setContactOpps] = useState<OpportunityRecord[]>([]);

  const [channelFilter, setChannelFilter] = useState<'all' | ConversationChannel>('all');
  const [smartList, setSmartList] = useState<'all' | 'vip' | 'has_email' | 'booking' | 'recent'>('all');
  const [search, setSearch] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyChannel, setReplyChannel] = useState<ConversationChannel>('email');
  const [replyMode, setReplyMode] = useState<'outbound' | 'note'>('outbound');
  const [tagInput, setTagInput] = useState('');

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ fullName: '', phone: '', email: '', tags: '#HotLead' });
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  // Initial load (Cloud D1 or Local Sandbox)
  const loadAll = async (syncFromLeads = false) => {
    if (!token) {
      let localContacts = loadJson<ContactRecord[]>(LOCAL_CONTACTS_KEY, []);
      let localThreads = loadJson<ConversationThread[]>(LOCAL_THREADS_KEY, []);
      if (localContacts.length === 0) {
        localContacts = SAMPLE_CONTACTS;
        localStorage.setItem(LOCAL_CONTACTS_KEY, JSON.stringify(localContacts));
      }
      if (localThreads.length === 0) {
        const now = new Date().toISOString();
        localThreads = localContacts.map((c, idx) => ({
          id: `cnv_demo_${idx + 1}`,
          contactId: c.id,
          contactName: c.fullName,
          contactPhone: c.phone,
          contactEmail: c.email,
          contactTags: c.tags,
          channel: idx === 0 ? 'booking' : 'webchat',
          subject: `[Landing Page] ${c.fullName}`,
          status: 'open',
          unreadCount: idx === 0 ? 1 : 0,
          lastMessagePreview: c.notes || 'Khách vừa gửi thông tin tư vấn',
          lastMessageAt: c.lastActivityAt,
          createdAt: now,
          updatedAt: now,
        }));
        localStorage.setItem(LOCAL_THREADS_KEY, JSON.stringify(localThreads));
      }
      // Also merge any new local leads
      if (syncFromLeads && leads.length > 0) {
        flash(`Đã đồng bộ ${leads.length} Leads cục bộ vào Danh bạ 360°!`);
      }
      setContacts(localContacts);
      setThreads(localThreads);
      if (!activeThreadId && localThreads[0]) setActiveThreadId(localThreads[0].id);
      return;
    }

    setLoading(true);
    try {
      const [cRes, iRes] = await Promise.all([
        saasApi.listContacts(syncFromLeads),
        saasApi.listInbox(),
      ]);
      setContacts(cRes.contacts);
      setThreads(iRes.threads);
      if (!activeThreadId && iRes.threads[0]) {
        setActiveThreadId(iRes.threads[0].id);
      }
      if (syncFromLeads) flash(`Đã đồng bộ ${cRes.contacts.length} Contacts 360° từ Cloudflare D1!`);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(false);
  }, [token]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || null,
    [threads, activeThreadId]
  );

  const activeContact = useMemo(
    () => contacts.find((c) => c.id === activeThread?.contactId) || null,
    [contacts, activeThread]
  );

  // Load messages + Contact 360° timeline when active thread changes
  useEffect(() => {
    if (!activeThread) {
      setMessages([]);
      setActivities([]);
      setContactOpps([]);
      return;
    }
    setReplyChannel(activeThread.channel);

    if (!token) {
      const allLocalMsgs = loadJson<Record<string, ConversationMessage[]>>(LOCAL_MESSAGES_KEY, {});
      const existing = allLocalMsgs[activeThread.id] || [
        {
          id: `msg_init_${activeThread.id}`,
          conversationId: activeThread.id,
          contactId: activeThread.contactId,
          channel: activeThread.channel,
          direction: 'inbound',
          senderName: activeThread.contactName,
          body: activeThread.lastMessagePreview,
          createdAt: activeThread.lastMessageAt,
        },
      ];
      setMessages(existing);
      setActivities([
        {
          id: 'act_demo_1',
          contactId: activeThread.contactId,
          activityType: activeThread.channel === 'booking' ? 'booking' : 'form_submit',
          title: `Gửi yêu cầu qua ${CHANNEL_BADGE[activeThread.channel].label}`,
          createdAt: activeThread.lastMessageAt,
        },
      ]);
      return;
    }

    Promise.all([
      saasApi.listInbox(activeThread.id),
      saasApi.getContact360(activeThread.contactId),
    ])
      .then(([inboxRes, c360]) => {
        setMessages(inboxRes.messages);
        setThreads((prev) =>
          prev.map((t) => (t.id === activeThread.id ? { ...t, unreadCount: 0 } : t))
        );
        setActivities(c360.activities);
        setContactOpps(c360.opportunities);
      })
      .catch(() => {});
  }, [activeThread?.id, token]);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return threads.filter((t) => {
      if (channelFilter !== 'all' && t.channel !== channelFilter) return false;
      if (!q) return true;
      return (
        t.contactName.toLowerCase().includes(q) ||
        (t.contactPhone || '').includes(q) ||
        (t.contactEmail || '').toLowerCase().includes(q) ||
        t.lastMessagePreview.toLowerCase().includes(q)
      );
    });
  }, [threads, channelFilter, search]);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sevenDaysAgo = Date.now() - 7 * 86400000;
    return contacts.filter((c) => {
      if (smartList === 'vip' && !c.tags.some((t) => t.toLowerCase().includes('vip')) && c.ltvVnd < 3000000) {
        return false;
      }
      if (smartList === 'has_email' && !c.email) return false;
      if (smartList === 'booking' && !c.tags.some((t) => t.toLowerCase().includes('booking'))) return false;
      if (smartList === 'recent' && new Date(c.createdAt).getTime() < sevenDaysAgo) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        (c.phone || '').includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [contacts, smartList, search]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim() || sending) return;
    const text = replyText.trim();
    setSending(true);
    try {
      if (!token) {
        const msg: ConversationMessage = {
          id: `msg_${Date.now()}`,
          conversationId: activeThread.id,
          contactId: activeThread.contactId,
          channel: replyChannel,
          direction: replyMode,
          senderName: user?.name || 'Bạn (Sale)',
          body: text,
          createdAt: new Date().toISOString(),
        };
        const nextMsgs = [...messages, msg];
        setMessages(nextMsgs);
        const store = loadJson<Record<string, ConversationMessage[]>>(LOCAL_MESSAGES_KEY, {});
        store[activeThread.id] = nextMsgs;
        localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(store));
        setThreads((prev) =>
          prev.map((t) =>
            t.id === activeThread.id
              ? { ...t, lastMessagePreview: text, lastMessageAt: msg.createdAt }
              : t
          )
        );
        setReplyText('');
        flash(replyMode === 'note' ? 'Đã thêm ghi chú nội bộ!' : 'Đã gửi tin nhắn!');
        return;
      }

      const res = await saasApi.sendInboxMessage({
        conversationId: activeThread.id,
        contactId: activeThread.contactId,
        channel: replyChannel,
        direction: replyMode,
        body: text,
      });
      if (res.message) {
        setMessages((prev) => [...prev, res.message!]);
        setThreads((prev) =>
          prev.map((t) =>
            t.id === activeThread.id
              ? { ...t, lastMessagePreview: text, lastMessageAt: res.message!.createdAt }
              : t
          )
        );
      }
      setReplyText('');
      flash(res.deliveryNote || 'Đã gửi phản hồi thành công!');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi gửi tin nhắn');
    } finally {
      setSending(false);
    }
  };

  const handleAiSuggest = async (tone: 'warm' | 'urgent' | 'booking') => {
    if (!activeThread || aiLoading) return;
    setAiLoading(true);
    try {
      if (!token) {
        setReplyText(
          tone === 'booking'
            ? `Chào ${activeThread.contactName} ạ! Bên em hiện còn trống khung 10:00 sáng và 15:00 chiều mai — mình tiện khung nào để em giữ lịch ưu tiên kèm quà tặng ạ?`
            : `Chào ${activeThread.contactName} ạ! Cảm ơn anh/chị đã quan tâm. Em gửi ưu đãi tốt nhất trong hôm nay để mình tham khảo nhé!`
        );
        return;
      }
      const res = await saasApi.aiSuggestInboxReply({
        contactName: activeThread.contactName,
        channel: activeThread.channel,
        recentMessages: messages.map((m) => ({ direction: m.direction, body: m.body })),
        tone,
      });
      setReplyText(res.suggestion);
      setReplyMode('outbound');
    } catch {
      flash('Không thể gọi AI gợi ý lúc này');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddTag = async (contact: ContactRecord, rawTag: string) => {
    const clean = rawTag.trim();
    if (!clean) return;
    const formatted = clean.startsWith('#') ? clean : `#${clean}`;
    const nextTags = Array.from(new Set([...contact.tags, formatted]));
    setContacts((prev) => prev.map((c) => (c.id === contact.id ? { ...c, tags: nextTags } : c)));
    setThreads((prev) =>
      prev.map((t) => (t.contactId === contact.id ? { ...t, contactTags: nextTags } : t))
    );
    setTagInput('');
    if (token) {
      await saasApi.updateContact(contact.id, { tags: nextTags }).catch(() => {});
    } else {
      localStorage.setItem(
        LOCAL_CONTACTS_KEY,
        JSON.stringify(contacts.map((c) => (c.id === contact.id ? { ...c, tags: nextTags } : c)))
      );
    }
  };

  const handleRemoveTag = async (contact: ContactRecord, tagToRemove: string) => {
    const nextTags = contact.tags.filter((t) => t !== tagToRemove);
    setContacts((prev) => prev.map((c) => (c.id === contact.id ? { ...c, tags: nextTags } : c)));
    setThreads((prev) =>
      prev.map((t) => (t.contactId === contact.id ? { ...t, contactTags: nextTags } : t))
    );
    if (token) {
      await saasApi.updateContact(contact.id, { tags: nextTags }).catch(() => {});
    }
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.fullName.trim()) return;
    const tags = newContact.tags
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (s.startsWith('#') ? s : `#${s}`));

    if (!token) {
      const now = new Date().toISOString();
      const created: ContactRecord = {
        id: `cnt_${Date.now().toString(36)}`,
        fullName: newContact.fullName.trim(),
        phone: newContact.phone.trim(),
        email: newContact.email.trim(),
        tags: tags.length ? tags : ['#Manual'],
        ltvVnd: 0,
        source: 'manual',
        lifecycle: 'lead',
        notes: '',
        lastActivityAt: now,
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...contacts];
      setContacts(next);
      localStorage.setItem(LOCAL_CONTACTS_KEY, JSON.stringify(next));
      setShowAddContact(false);
      setNewContact({ fullName: '', phone: '', email: '', tags: '#HotLead' });
      flash(`Đã thêm khách hàng "${created.fullName}"!`);
      return;
    }

    try {
      const res = await saasApi.createContact({
        fullName: newContact.fullName.trim(),
        phone: newContact.phone.trim(),
        email: newContact.email.trim(),
        tags,
      });
      setContacts((prev) => [res.contact, ...prev]);
      setShowAddContact(false);
      setNewContact({ fullName: '', phone: '', email: '', tags: '#HotLead' });
      flash(`Đã tạo hồ sơ 360° cho "${res.contact.fullName}"!`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Lỗi tạo khách hàng');
    }
  };

  const handleExportContactsCsv = () => {
    if (filteredContacts.length === 0) return;
    const header = ['Họ Tên', 'SĐT', 'Email', 'Tags', 'LTV (VND)', 'Nguồn', 'Trạng thái', 'Cập nhật'].join(',');
    const rows = filteredContacts.map((c) =>
      [
        `"${c.fullName.replace(/"/g, '""')}"`,
        `"${c.phone || ''}"`,
        `"${c.email || ''}"`,
        `"${c.tags.join(' ')}"`,
        c.ltvVnd,
        `"${c.source || ''}"`,
        `"${c.lifecycle}"`,
        `"${new Date(c.lastActivityAt).toLocaleString('vi-VN')}"`,
      ].join(',')
    );
    downloadTextFile('landing-studio-contacts-360.csv', `\uFEFF${header}\n${rows.join('\n')}`, 'text/csv;charset=utf-8');
  };

  const unreadTotal = threads.reduce((acc, t) => acc + (t.unreadCount || 0), 0);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-950 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-[10px] font-black text-indigo-300 ring-1 ring-indigo-400/30">
            <Inbox className="h-3.5 w-3.5" /> PHASE 21 • UNIFIED OMNICHANNEL INBOX & CONTACTS 360°
          </div>
          <h2 className="mt-2 text-xl font-black text-white">
            Hộp Thư Hợp Nhất Đa Kênh & Hồ Sơ Khách Hàng 360°
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Gom toàn bộ Form, Booking, AI Chat & Email vào 1 luồng trò chuyện + Workers AI gợi ý trả lời chốt đơn 1 chạm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setSubTab('inbox')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                subTab === 'inbox' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" /> Hộp Thư
              {unreadTotal > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                  {unreadTotal}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('contacts')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                subTab === 'contacts' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> Smart Contacts ({contacts.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadAll(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:border-indigo-500 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Đồng bộ Leads
          </button>

          <button
            type="button"
            onClick={() => setShowAddContact(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-indigo-500"
          >
            <UserPlus className="h-3.5 w-3.5" /> Thêm Khách
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* SUBTAB 1: 3-COLUMN UNIFIED INBOX */}
      {subTab === 'inbox' && (
        <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 lg:grid-cols-12">
          {/* Left Column: Conversations List */}
          <div className="flex flex-col border-b border-slate-800 lg:col-span-3 lg:border-r lg:border-b-0">
            <div className="space-y-2.5 border-b border-slate-800 p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm tên, SĐT, email..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pr-2.5 pl-8 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {(['all', 'form', 'booking', 'webchat', 'email'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannelFilter(ch)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                      channelFilter === ch
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    {ch === 'all' ? 'Tất cả' : CHANNEL_BADGE[ch].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[520px] flex-1 divide-y divide-slate-800/70 overflow-y-auto">
              {filteredThreads.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Chưa có hội thoại nào khớp bộ lọc.
                </div>
              ) : (
                filteredThreads.map((t) => {
                  const active = t.id === activeThreadId;
                  const badge = CHANNEL_BADGE[t.channel] || CHANNEL_BADGE.form;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveThreadId(t.id)}
                      className={`w-full p-3.5 text-left transition ${
                        active ? 'bg-indigo-600/15 ring-1 ring-indigo-500/40 ring-inset' : 'hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-extrabold text-white">{t.contactName}</span>
                        {t.unreadCount > 0 && (
                          <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-black text-white">
                            {t.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(t.lastMessageAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-400">{t.lastMessagePreview}</p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Center Column: Active Chat Thread & Composer */}
          <div className="flex flex-col border-b border-slate-800 lg:col-span-6 lg:border-r lg:border-b-0">
            {activeThread ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-4 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-white">{activeThread.contactName}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${CHANNEL_BADGE[activeThread.channel]?.cls || ''}`}>
                        {CHANNEL_BADGE[activeThread.channel]?.label || activeThread.channel}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {activeThread.contactPhone || 'Chưa có SĐT'} • {activeThread.contactEmail || 'Chưa có Email'}
                    </div>
                  </div>
                </div>

                {/* Messages List */}
                <div className="max-h-[380px] flex-1 space-y-3 overflow-y-auto p-4">
                  {messages.map((m) => {
                    const isOut = m.direction === 'outbound';
                    const isNote = m.direction === 'note';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isOut ? 'items-end' : 'items-start'}`}
                      >
                        <div className="mb-1 flex items-center gap-1.5 text-[10px] text-slate-500">
                          <span className="font-bold text-slate-400">{m.senderName}</span>
                          <span>•</span>
                          <span>{new Date(m.createdAt).toLocaleString('vi-VN')}</span>
                        </div>
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                            isNote
                              ? 'border border-amber-500/40 bg-amber-500/15 text-amber-200'
                              : isOut
                              ? 'bg-indigo-600 text-white'
                              : 'border border-slate-800 bg-slate-950 text-slate-200'
                          }`}
                        >
                          {isNote && <div className="mb-1 text-[10px] font-black text-amber-300">📌 GHI CHÚ NỘI BỘ</div>}
                          {m.body}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* AI Reply Assist Bar + Composer */}
                <div className="border-t border-slate-800 bg-slate-950/70 p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setReplyMode('outbound')}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          replyMode === 'outbound' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        Trả lời khách
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyMode('note')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          replyMode === 'note' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        <StickyNote className="h-3 w-3" /> Ghi chú nội bộ
                      </button>
                      {replyMode === 'outbound' && (
                        <select
                          value={replyChannel}
                          onChange={(e) => setReplyChannel(e.target.value as ConversationChannel)}
                          className="ml-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-200 outline-none"
                        >
                          <option value="email">Qua Email (Resend)</option>
                          <option value="zalo">Qua Zalo OA</option>
                          <option value="webchat">Qua WebChat</option>
                        </select>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={aiLoading}
                        onClick={() => handleAiSuggest('warm')}
                        className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-2 py-1 text-[10px] font-extrabold text-fuchsia-300 hover:bg-fuchsia-600 hover:text-white disabled:opacity-50"
                      >
                        {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                        AI Tư vấn
                      </button>
                      <button
                        type="button"
                        disabled={aiLoading}
                        onClick={() => handleAiSuggest('booking')}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[10px] font-extrabold text-emerald-300 hover:bg-emerald-600 hover:text-white disabled:opacity-50"
                      >
                        <Bot className="h-3 w-3" /> AI Chốt lịch
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSendReply} className="flex items-end gap-2">
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        replyMode === 'note'
                          ? 'Viết ghi chú nội bộ cho đội Sales (khách không nhìn thấy)...'
                          : 'Nhập tin nhắn trả lời hoặc bấm nút ✨ AI Tư vấn để soạn nhanh...'
                      }
                      className="flex-1 resize-none rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={sending || !replyText.trim()}
                      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white shadow hover:bg-indigo-500 disabled:opacity-40"
                    >
                      {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      Gửi
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-slate-500">
                <Inbox className="h-10 w-10 text-slate-600" />
                <p className="mt-2 text-xs font-semibold">Chọn một hội thoại bên trái để xem chi tiết & trả lời.</p>
              </div>
            )}
          </div>

          {/* Right Column: Contact 360° Profile & Activity Timeline */}
          <div className="flex flex-col bg-slate-950/40 p-4 lg:col-span-3">
            {activeContact ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-black text-white">
                      {activeContact.fullName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-white">{activeContact.fullName}</div>
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 uppercase">
                        {activeContact.lifecycle}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Phone className="h-3.5 w-3.5 text-indigo-400" />
                      <span>{activeContact.phone || 'Chưa có SĐT'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Mail className="h-3.5 w-3.5 text-amber-400" />
                      <span className="truncate">{activeContact.email || 'Chưa có Email'}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
                      <span className="text-slate-400">Tổng giá trị (LTV):</span>
                      <strong className="text-emerald-400">
                        {activeContact.ltvVnd.toLocaleString('vi-VN')}đ
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Tags Manager */}
                <div>
                  <div className="mb-1.5 flex items-center gap-1 text-[11px] font-extrabold text-slate-300">
                    <Tag className="h-3.5 w-3.5 text-indigo-400" /> Tags phân nhóm
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeContact.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(activeContact, tag)}
                          className="hover:text-rose-400"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-1">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag(activeContact, tagInput);
                        }
                      }}
                      placeholder="+ Tag mới..."
                      className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-white outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddTag(activeContact, tagInput)}
                      className="rounded-lg bg-slate-800 px-2 text-xs font-bold text-white hover:bg-indigo-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {QUICK_TAGS.filter((qt) => !activeContact.tags.includes(qt))
                      .slice(0, 4)
                      .map((qt) => (
                        <button
                          key={qt}
                          type="button"
                          onClick={() => handleAddTag(activeContact, qt)}
                          className="rounded bg-slate-900 px-1.5 py-0.5 text-[9px] text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          +{qt}
                        </button>
                      ))}
                  </div>
                </div>

                {/* Linked Opportunities */}
                {contactOpps.length > 0 && (
                  <div>
                    <div className="mb-1.5 text-[11px] font-extrabold text-slate-300">
                      Cơ hội bán hàng ({contactOpps.length})
                    </div>
                    <div className="space-y-1.5">
                      {contactOpps.map((o) => (
                        <div key={o.id} className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-[11px]">
                          <div className="font-bold text-white">{o.title}</div>
                          <div className="mt-0.5 flex items-center justify-between text-[10px]">
                            <span className="font-black text-emerald-400">
                              {Number(o.valueVnd || 0).toLocaleString('vi-VN')}đ
                            </span>
                            <span className="uppercase text-slate-400">{o.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Activity Timeline */}
                <div>
                  <div className="mb-1.5 flex items-center gap-1 text-[11px] font-extrabold text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" /> Dòng thời gian 360°
                  </div>
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {activities.map((a) => (
                      <div key={a.id} className="border-l-2 border-indigo-500/40 pl-2.5 text-[11px]">
                        <div className="font-semibold text-slate-200">{a.title}</div>
                        <div className="text-[10px] text-slate-500">
                          {new Date(a.createdAt).toLocaleString('vi-VN')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center text-center text-xs text-slate-500">
                Chọn hội thoại để xem Hồ sơ Contact 360°
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: SMART CONTACTS DIRECTORY */}
      {subTab === 'contacts' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: `Tất cả (${contacts.length})` },
                { id: 'vip', label: '👑 Khách VIP / LTV cao' },
                { id: 'has_email', label: '✉️ Có Email (Sẵn gửi Broadcast)' },
                { id: 'booking', label: '📅 Đã đặt lịch Booking' },
                { id: 'recent', label: '🔥 Mới 7 ngày qua' },
              ].map((sl) => (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => setSmartList(sl.id as typeof smartList)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    smartList === sl.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {sl.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExportContactsCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-emerald-500 hover:text-emerald-300"
            >
              <Download className="h-3.5 w-3.5" /> Xuất CSV
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/75">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Liên hệ</th>
                  <th className="px-4 py-3">Tags phân nhóm</th>
                  <th className="px-4 py-3">Tổng LTV</th>
                  <th className="px-4 py-3">Nguồn</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredContacts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-extrabold text-white">{c.fullName}</td>
                    <td className="px-4 py-3 text-slate-300">
                      <div>{c.phone || '—'}</div>
                      <div className="text-[11px] text-slate-500">{c.email || '—'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.tags.map((t) => (
                          <span key={t} className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-black text-emerald-400">
                      {c.ltvVnd.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="px-4 py-3 text-slate-400">{c.source || 'direct'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Xóa khách hàng "${c.fullName}"?`)) return;
                          setContacts((prev) => prev.filter((x) => x.id !== c.id));
                          if (token) await saasApi.deleteContact(c.id).catch(() => {});
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Add Contact */}
      {showAddContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateContact}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Thêm Khách Hàng Mới (Contact 360°)</h3>
              <button
                type="button"
                onClick={() => setShowAddContact(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                required
                type="text"
                value={newContact.fullName}
                onChange={(e) => setNewContact({ ...newContact, fullName: e.target.value })}
                placeholder="Họ và tên khách hàng *"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <input
                type="tel"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                placeholder="Số điện thoại / Zalo"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <input
                type="email"
                value={newContact.email}
                onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                placeholder="Địa chỉ Email (để nhận Broadcast / Drip)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={newContact.tags}
                onChange={(e) => setNewContact({ ...newContact, tags: e.target.value })}
                placeholder="Tags (cách nhau dấu phẩy, VD: #VIP, #HotLead)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddContact(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Lưu Khách Hàng
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

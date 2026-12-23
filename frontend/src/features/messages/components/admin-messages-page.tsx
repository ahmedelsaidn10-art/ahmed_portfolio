"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/shared/data-state";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import {
  CheckCircle2, ChevronLeft, ChevronRight, Eye, Inbox, Mail, MailOpen,
  RefreshCw, Reply, Search, SearchX, Trash2, UserRound, X,
} from "lucide-react";
import { messagesApi, type MessageDto } from "@/features/messages/services/messages-api";

type MessageFilter = "all" | "unread" | "read";
type InboxMessage = MessageDto;

const pageSize = 5;

export function AdminMessagesPage() {
  const t = useTranslations("adminMessages");
  const stateText = useTranslations("asyncState");
  const { locale } = useUiPreferences();
  const rtl = locale === "ar";
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<MessageFilter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState(false);

  useEffect(() => { let active = true; messagesApi.list({ limit: 100 }).then(({ items }) => { if (active) { setMessages(items); setApiError(false); } }).catch(() => { if (active) setApiError(true); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);

  const localizedMessages = messages;
  const selectedMessage = localizedMessages.find((message) => message.id === selectedId) ?? null;
  const pendingDelete = messages.find((message) => message.id === deleteId) ?? null;
  const unreadCount = messages.filter((message) => !message.isRead).length;
  const readCount = messages.length - unreadCount;
  const filteredMessages = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return localizedMessages.filter((message) => {
      const matchesFilter = filter === "all" || (filter === "unread" ? !message.isRead : message.isRead);
      const matchesQuery = !normalizedQuery || [message.senderName, message.email, message.subject, message.body]
        .some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
      return matchesFilter && matchesQuery;
    });
  }, [filter, localizedMessages, query]);
  const pageCount = Math.max(1, Math.ceil(filteredMessages.length / pageSize));
  const visibleMessages = filteredMessages.slice((page - 1) * pageSize, page * pageSize);
  const start = filteredMessages.length ? (page - 1) * pageSize + 1 : 0;
  const end = Math.min(page * pageSize, filteredMessages.length);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  async function openMessage(message: InboxMessage) {
    setSelectedId(message.id);
    if (!message.isRead) { try { const updated = await messagesApi.setRead(message.id, true); setMessages((current) => current.map((item) => item.id === message.id ? updated : item)); } catch { setToast(rtl ? "تعذر تحديث حالة الرسالة." : "Could not update the message."); } }
  }

  async function toggleRead(message: InboxMessage) {
    try { await messagesApi.setRead(message.id, !message.isRead); } catch { setToast(rtl ? "تعذر تحديث حالة الرسالة." : "Could not update the message."); return; }
    setMessages((current) => current.map((item) => item.id === message.id ? { ...item, isRead: !item.isRead } : item));
    setToast(message.isRead ? t("toastMarkedUnread") : t("toastMarkedRead"));
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try { await messagesApi.remove(deleteId); } catch { setToast(rtl ? "تعذر حذف الرسالة." : "Could not delete the message."); return; }
    setMessages((current) => current.filter((item) => item.id !== deleteId));
    setSelectedId(null);
    setDeleteId(null);
    setToast(t("toastDeleted"));
  }

  async function refreshInbox() {
    setRefreshing(true);
    try { const { items } = await messagesApi.list({ limit: 100 }); setMessages(items); setApiError(false); setToast(t("toastRefreshed")); }
    catch { setApiError(true); setToast(rtl ? "تعذر تحميل الرسائل." : "Could not load messages."); }
    finally { setRefreshing(false); }
  }

  const stats = [
    { label: t("totalMessages"), value: messages.length, icon: Mail, tone: "indigo" },
    { label: t("unreadMessages"), value: unreadCount, icon: MailOpen, tone: "cyan" },
    { label: t("readMessages"), value: readCount, icon: CheckCircle2, tone: "green" },
  ];
  const filters: { id: MessageFilter; label: string }[] = [
    { id: "all", label: t("allMessages") },
    { id: "unread", label: t("unread") },
    { id: "read", label: t("read") },
  ];

  if (loading) return <PageLoading label={stateText("loadingContent")} />;

  return (
    <main className="admin-messages-page" dir={rtl ? "rtl" : "ltr"}>
      {apiError && <div className="admin-message-api-warning" role="alert">{rtl ? "تعذر الاتصال بخدمة الرسائل. أعد المحاولة." : "Could not connect to the messages API. Please retry."}</div>}
      <section className="admin-message-stat-grid" aria-label={t("statisticsLabel")}>
        {stats.map(({ label, value, icon: Icon, tone }) => <article className="admin-message-stat-card" key={label}>
          <div><span>{label}</span><strong>{value}</strong></div>
          <span className={`admin-message-stat-icon tone-${tone}`}><Icon size={23} /></span>
        </article>)}
      </section>

      <section className="admin-message-controls" aria-label={t("searchAndFilters")}>
        <label className="admin-message-search">
          <Search size={19} aria-hidden="true" />
          <input type="search" aria-label={t("searchLabel")} placeholder={t("searchPlaceholder")} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        </label>
        <div className="admin-message-filter-row">
          <div className="admin-message-filter-tabs" role="tablist" aria-label={t("filterTabs")}>
            {filters.map(({ id, label }) => <button key={id} type="button" role="tab" aria-selected={filter === id} className={filter === id ? "is-active" : ""} onClick={() => { setFilter(id); setPage(1); }}>{label}</button>)}
          </div>
          <button className={`admin-message-refresh${refreshing ? " is-refreshing" : ""}`} type="button" onClick={refreshInbox} aria-label={t("refresh")} title={t("refresh")} disabled={refreshing}><RefreshCw size={18} /></button>
        </div>
      </section>

      {messages.length === 0 ? <section className="admin-message-empty-state">
        <span><Inbox size={27} /></span><h2>{t("emptyTitle")}</h2><p>{t("emptyDescription")}</p>
      </section> : filteredMessages.length === 0 ? <section className="admin-message-empty-state is-no-results">
        <span><SearchX size={27} /></span><h2>{t("noResultsTitle")}</h2><p>{t("noResultsDescription")}</p><button type="button" onClick={() => { setQuery(""); setFilter("all"); }}>{t("clearFilters")}</button>
      </section> : <section className="admin-message-list" aria-label={t("allMessages")}>
        {visibleMessages.map((message) => <article className={`admin-message-card${message.isRead ? " is-read" : " is-unread"}`} key={message.id} tabIndex={0} aria-label={`${t("viewMessage")}: ${message.subject}`} onClick={(event) => { if (event.target instanceof HTMLElement && event.target.closest("button, a")) return; void openMessage(message); }} onKeyDown={(event) => { if (event.target !== event.currentTarget) return; if (event.key === "Enter" || event.key === " ") { event.preventDefault(); void openMessage(message); } }}>
          <div className="admin-message-card-heading">
            <div className="admin-message-sender-line">
              {!message.isRead && <span className="admin-message-unread-dot" aria-label={t("statusUnread")} />}
              <h2>{message.senderName}</h2><span className="admin-message-email" dir="ltr">{message.email}</span>
            </div>
            <div className="admin-message-date-status"><time>{new Intl.DateTimeFormat(rtl ? "ar-EG" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(message.receivedAt))}</time><span className={`admin-message-status${message.isRead ? " is-read" : " is-unread"}`}>{message.isRead ? t("statusRead") : t("statusUnread")}</span></div>
          </div>
          <div className="admin-message-card-copy"><h3>{message.subject}</h3><p>{message.body}</p></div>
          <div className="admin-message-card-actions">
            <button className="admin-message-view" type="button" onClick={() => openMessage(message)}><Eye size={15} />{t("viewMessage")}</button>
            <button className="admin-message-toggle-read" type="button" onClick={() => toggleRead(message)}>{message.isRead ? <MailOpen size={15} /> : <Mail size={15} />}{message.isRead ? t("markAsUnread") : t("markAsRead")}</button>
            <button className="admin-message-delete" type="button" onClick={() => setDeleteId(message.id)}><Trash2 size={15} />{t("deleteMessage")}</button>
          </div>
        </article>)}
      </section>}

      <nav className="admin-message-pagination" aria-label={t("allMessages")}>
        <p>{t.rich("showingRange", {
          start: () => <bdi dir="ltr">{start}</bdi>,
          end: () => <bdi dir="ltr">{end}</bdi>,
          total: () => <bdi dir="ltr">{filteredMessages.length}</bdi>,
        })}</p>
        <div>
          <button type="button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>{rtl ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}{t("previous")}</button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} className={`admin-message-page-number${page === number ? " is-active" : ""}`} type="button" aria-current={page === number ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>)}
          <button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>{t("next")}{rtl ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}</button>
        </div>
      </nav>

      {selectedMessage && <div className="admin-message-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}>
        <section className="admin-message-details-modal" role="dialog" aria-modal="true" aria-labelledby="admin-message-detail-subject">
          <header><div><span className={`admin-message-status${selectedMessage.isRead ? " is-read" : " is-unread"}`}>{selectedMessage.isRead ? t("statusRead") : t("statusUnread")}</span><time>{new Intl.DateTimeFormat(rtl ? "ar-EG" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(selectedMessage.receivedAt))}</time><h2 id="admin-message-detail-subject">{selectedMessage.subject}</h2></div><button type="button" aria-label={t("closeDetails")} onClick={() => setSelectedId(null)}><X size={18} /></button></header>
          <div className="admin-message-detail-sender"><span><UserRound size={19} /></span><div><strong>{selectedMessage.senderName}</strong><a href={`mailto:${selectedMessage.email}`} dir="ltr">{selectedMessage.email}</a></div></div>
          <p className="admin-message-detail-body">{selectedMessage.body}</p>
          <footer><button className="admin-message-delete" type="button" onClick={() => { setDeleteId(selectedMessage.id); setSelectedId(null); }}><Trash2 size={15} />{t("deleteMessage")}</button><div><button className="admin-message-toggle-read" type="button" onClick={() => toggleRead(selectedMessage)}>{selectedMessage.isRead ? <Mail size={15} /> : <MailOpen size={15} />}{selectedMessage.isRead ? t("markAsUnread") : t("markAsRead")}</button><a href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(selectedMessage.subject)}`}><Reply size={15} />{t("replyViaEmail")}</a></div></footer>
        </section>
      </div>}

      {pendingDelete && <div className="admin-message-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteId(null); }}>
        <section className="admin-message-delete-modal" role="dialog" aria-modal="true" aria-labelledby="admin-message-delete-title">
          <div className="admin-message-delete-copy"><span><Trash2 size={22} /></span><div><h2 id="admin-message-delete-title">{t("deleteTitle")}</h2><p>{t("deleteWarning")}</p><strong>{pendingDelete.subject}</strong></div></div>
          <footer><button type="button" onClick={() => setDeleteId(null)}>{t("cancel")}</button><button type="button" onClick={confirmDelete}>{t("confirmDelete")}</button></footer>
        </section>
      </div>}

      {toast && <div className="admin-message-toast" role="status" aria-live="polite"><CheckCircle2 size={19} /><span>{toast}</span><button type="button" onClick={() => setToast("")} aria-label={t("closeDetails")}><X size={15} /></button></div>}
    </main>
  );
}

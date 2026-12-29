import React, { useState, useEffect, useRef, useCallback } from 'react';
import Avatar from './ui/Avatar';
import { useSelector } from 'react-redux';
import { getSocket } from '../utils/socket';
import API from '../utils/api';
import { Send, Loader2, Trash2 } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';

// ─── helpers ─────────────────────────────────────────────────────────────────


function dateLabel(dateStr) {
  const d = new Date(dateStr);
  if (isToday(d))     return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d, yyyy');
}

function timeLabel(dateStr) {
  return format(new Date(dateStr), 'h:mm a');
}

// ─── Component ───────────────────────────────────────────────────────────────

/**
 * @param mode       "project" | "task"
 * @param contextId  projectId | taskId
 * @param members    project members or task assignees (for typing indicator display)
 */
const ChatBox = ({ mode, contextId, members = [] }) => {
  const { user: currentUser } = useSelector((state) => state.auth);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState({});   // { username: timeout }
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const textRef = useRef(null);
  const typingTimerRef = useRef(null);

  const endpoint = mode === 'project' ? 'project' : 'task';
  const joinEvent  = mode === 'project' ? 'join:project'         : 'join:task';
  const leaveEvent = mode === 'project' ? 'leave:project'        : 'leave:task';
  const sendEvent  = mode === 'project' ? 'chat:project'         : 'chat:task';
  const recvEvent  = mode === 'project' ? 'chat:project:message' : 'chat:task:message';
  const typSend    = mode === 'project' ? 'typing:project'       : 'typing:task';
  const typRecv    = mode === 'project' ? 'typing:project'       : 'typing:task';
  const payload    = mode === 'project' ? { projectId: contextId } : { taskId: contextId };

  // Scroll to bottom
  const scrollDown = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  }, []);

  // Load history
  useEffect(() => {
    if (!contextId) return;
    setLoading(true);
    setMessages([]);
    API.get(`/chat/${endpoint}/${contextId}`)
      .then((r) => setMessages(r.data.messages || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [contextId, endpoint]);

  // Socket: join room, listen for new messages + typing
  useEffect(() => {
    if (!contextId) return;

    const tryAttach = () => {
      const socket = getSocket();
      if (!socket?.connected) return false;

      socket.emit(joinEvent, contextId);

      const onMessage = (msg) => {
        setMessages((prev) => {
          if (prev.find((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
        scrollDown();
      };

      const onTyping = ({ username, isTyping }) => {
        if (username === currentUser?.username) return;
        setTypingUsers((prev) => {
          const next = { ...prev };
          if (isTyping) {
            next[username] = true;
          } else {
            delete next[username];
          }
          return next;
        });
      };

      socket.on(recvEvent, onMessage);
      socket.on(typRecv,   onTyping);

      return () => {
        socket.emit(leaveEvent, contextId);
        socket.off(recvEvent, onMessage);
        socket.off(typRecv,   onTyping);
      };
    };

    // Retry until socket is ready
    let cleanup = null;
    const interval = setInterval(() => {
      cleanup = tryAttach();
      if (cleanup) clearInterval(interval);
    }, 300);

    return () => {
      clearInterval(interval);
      if (typeof cleanup === 'function') cleanup();
    };
  }, [contextId, joinEvent, leaveEvent, recvEvent, typRecv, scrollDown, currentUser]);

  useEffect(() => scrollDown(), [messages, scrollDown]);

  // Send a message
  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    const socket = getSocket();
    if (!socket?.connected) return;
    setSending(true);
    socket.emit(sendEvent, { ...payload, text: trimmed });
    setText('');
    setSending(false);
    textRef.current?.focus();
  };

  // Typing indicator
  const handleTyping = (v) => {
    setText(v);
    const socket = getSocket();
    if (!socket?.connected) return;
    socket.emit(typSend, { ...payload, isTyping: true });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit(typSend, { ...payload, isTyping: false });
    }, 1500);
  };

  // Delete a message
  const handleDelete = async (msgId) => {
    try {
      await API.delete(`/chat/${msgId}`);
      setMessages((prev) => prev.filter((m) => m._id !== msgId));
    } catch (_) {}
  };

  // Group messages by date
  const grouped = messages.reduce((acc, msg) => {
    const label = dateLabel(msg.createdAt);
    if (!acc[label]) acc[label] = [];
    acc[label].push(msg);
    return acc;
  }, {});

  const typingList = Object.keys(typingUsers);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* ── Message area ──────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 min-h-0">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="text-lagoon-ink animate-spin" />
          </div>
        )}

        {!loading && messages.length === 0 && (
          <p className="py-16 text-center text-sm text-ink-3">No messages yet</p>
        )}

        {Object.entries(grouped).map(([dateStr, msgs]) => (
          <div key={dateStr}>
            {/* Date separator */}
            <p className="my-4 text-center text-xs text-ink-3">{dateStr}</p>

            {/* Messages */}
            {msgs.map((msg) => {
              const isMe = msg.sender?._id === currentUser?._id || msg.sender?._id === currentUser?.id;
              const username = msg.sender?.username || '?';
              return (
                <div
                  key={msg._id}
                  className={`flex items-end gap-2 mb-2 group ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Avatar */}
                  {!isMe && (
                    <Avatar name={username} src={msg.sender?.avatar} className="mb-5" />
                  )}

                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[75%]`}>
                    {/* Sender name (only for others) */}
                    {!isMe && (
                      <span className="text-xs text-ink-2 mb-1 ml-1">{username}</span>
                    )}

                    {/* Bubble */}
                    <div className={`relative rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMe
                        ? 'bg-action text-on-action rounded-br-md'
                        : 'bg-raised text-ink rounded-bl-md'
                    }`}>
                      {msg.text}
                      {/* Delete button (mine only) */}
                      {isMe && (
                        <button
                          onClick={() => handleDelete(msg._id)}
                          aria-label="Delete message"
                          className="absolute -top-2 -left-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex w-6 h-6 bg-surface border border-garnet/30 rounded-full items-center justify-center text-garnet-ink hover:bg-garnet-soft transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>

                    {/* Timestamp */}
                    <span className={`text-xs mt-1 text-ink-3 px-1`}>
                      {timeLabel(msg.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Typing indicator */}
        {typingList.length > 0 && (
          <div className="flex items-center gap-2 py-1 px-2">
            <span className="text-xs text-ink-3">
              {typingList.join(', ')} {typingList.length === 1 ? 'is' : 'are'} typing…
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ─────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 border-t border-line p-4 bg-surface">
        <div className="flex items-end gap-2">

          <div className="flex-1 flex items-end gap-2 bg-surface border border-line-strong rounded-lg px-3 py-2.5 focus-within:border-lagoon focus-within:ring-2 focus-within:ring-lagoon/20 transition-colors">
            <textarea
              ref={textRef}
              rows={1}
              aria-label="Message"
              placeholder="Write a message"
              value={text}
              onChange={(e) => {
                handleTyping(e.target.value);
                // auto-grow
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="flex-1 bg-transparent text-sm text-ink resize-none outline-none placeholder:text-ink-3 font-medium leading-relaxed min-h-[20px]"
              style={{ height: '20px' }}
            />
          </div>

          <button
            aria-label="Send message"
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="w-10 h-10 rounded-lg bg-action text-on-action flex items-center justify-center hover:bg-action-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
          >
            {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-3">Enter to send, Shift+Enter for a new line</p>
      </div>
    </div>
  );
};

export default ChatBox;

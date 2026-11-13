
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";

import { BASE_URL } from "./utils/constants";
import { addConnections } from "./utils/connectionsSlice";

const DEFAULT_AVATAR =
    "https://cdn-icons-png.flaticon.com/512/149/149071.png";

const STORAGE_KEY = "devcircle-chat-demo-v1";

const getName = (user) =>
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "Developer";

const getTime = (date) =>
    new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });

const Avatar = ({ user, size = "h-12 w-12" }) => {
    return (
        <img
            src={user?.photoUrl || DEFAULT_AVATAR}
            alt={`${getName(user)} profile`}
            className={`${size} shrink-0 rounded-2xl border border-white/10 bg-slate-800 object-cover`}
            onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = DEFAULT_AVATAR;
            }}
        />
    );
};

const Chat = () => {
    const dispatch = useDispatch();

    const cachedConnections = useSelector(
        (store) => store.connections
    );

    const [contacts, setContacts] = useState(
        Array.isArray(cachedConnections) ? cachedConnections : []
    );

    const [activeContactId, setActiveContactId] = useState(null);
    const [search, setSearch] = useState("");
    const [draft, setDraft] = useState("");
    const [messagesByContact, setMessagesByContact] = useState({});
    const [messagesReady, setMessagesReady] = useState(false);

    const [loading, setLoading] = useState(
        !Array.isArray(cachedConnections)
    );
    const [error, setError] = useState("");
    const [showConversation, setShowConversation] = useState(false);

    const messagesEndRef = useRef(null);

    // Load existing local demo messages.
    useEffect(() => {
        try {
            const savedMessages = localStorage.getItem(STORAGE_KEY);

            if (savedMessages) {
                const parsedMessages = JSON.parse(savedMessages);

                if (
                    parsedMessages &&
                    typeof parsedMessages === "object" &&
                    !Array.isArray(parsedMessages)
                ) {
                    setMessagesByContact(parsedMessages);
                }
            }
        } catch (err) {
            console.error("Unable to load local chat messages:", err);
        } finally {
            setMessagesReady(true);
        }
    }, []);

    // Save messages locally in this browser.
    useEffect(() => {
        if (!messagesReady) return;

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(messagesByContact)
            );
        } catch (err) {
            console.error("Unable to save local chat messages:", err);
        }
    }, [messagesByContact, messagesReady]);

    // Fetch connections if they are not already available in Redux.
    const fetchConnections = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${BASE_URL}/user/connections`,
                { withCredentials: true }
            );

            const users = response.data?.data;

            if (!Array.isArray(users)) {
                throw new Error("Invalid connections data received.");
            }

            const uniqueUsers = [
                ...new Map(
                    users
                        .filter((user) => user?._id)
                        .map((user) => [String(user._id), user])
                ).values(),
            ];

            setContacts(uniqueUsers);
            dispatch(addConnections(uniqueUsers));
        } catch (err) {
            console.error("Unable to fetch chat contacts:", err);

            setError(
                err.response?.data?.message ||
                    "Unable to load your connections."
            );
        } finally {
            setLoading(false);
        }
    }, [dispatch]);

    useEffect(() => {
        if (Array.isArray(cachedConnections)) {
            setContacts(cachedConnections);
            setLoading(false);
        } else {
            fetchConnections();
        }
    }, [cachedConnections, fetchConnections]);

    // Select the first contact by default.
    useEffect(() => {
        if (!activeContactId && contacts.length > 0) {
            setActiveContactId(contacts[0]._id);
        }
    }, [contacts, activeContactId]);

    const activeContact = contacts.find(
        (contact) =>
            String(contact._id) === String(activeContactId)
    );

    const activeMessages = activeContactId
        ? messagesByContact[activeContactId] || []
        : [];

    // Search contacts.
    const filteredContacts = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return contacts;

        return contacts.filter((contact) => {
            const name = getName(contact).toLowerCase();
            const about = (contact.about || "").toLowerCase();

            const skills = Array.isArray(contact.skills)
                ? contact.skills.join(" ").toLowerCase()
                : "";

            return (
                name.includes(query) ||
                about.includes(query) ||
                skills.includes(query)
            );
        });
    }, [contacts, search]);

    // Scroll to the latest message.
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
        });
    }, [activeMessages.length, activeContactId]);

    // Send a local demo message.
    const handleSendMessage = (event) => {
        event.preventDefault();

        const text = draft.trim();

        if (!text || !activeContactId) return;

        const newMessage = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            text,
            sender: "me",
            createdAt: new Date().toISOString(),
        };

        setMessagesByContact((previous) => ({
            ...previous,
            [activeContactId]: [
                ...(previous[activeContactId] || []),
                newMessage,
            ],
        }));

        setDraft("");
    };

    const handleSelectContact = (contact) => {
        setActiveContactId(contact._id);
        setShowConversation(true);
    };

    // Loading state.
    if (loading) {
        return (
            <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#090c14] text-center text-white">
                <span className="loading loading-spinner loading-lg text-violet-400" />

                <h2 className="mt-5 text-xl font-semibold">
                    Opening your messages
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                    Loading your developer network...
                </p>
            </main>
        );
    }

    // Error state.
    if (error) {
        return (
            <main className="flex min-h-[75vh] items-center justify-center bg-[#090c14] px-4">
                <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-400/10 text-3xl text-red-300">
                        !
                    </div>

                    <h2 className="mt-5 text-2xl font-bold text-white">
                        Couldn't open messages
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-slate-400">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={fetchConnections}
                        className="mt-6 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
                    >
                        Try again
                    </button>
                </div>
            </main>
        );
    }

    // No connections.
    if (contacts.length === 0) {
        return (
            <main className="flex min-h-[75vh] items-center justify-center bg-[#090c14] px-4 py-12 text-center">
                <div className="max-w-md">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/15 bg-violet-500/[0.08] text-4xl">
                        💬
                    </div>

                    <h1 className="mt-6 text-3xl font-bold text-white">
                        Your conversations start here
                    </h1>

                    <p className="mt-3 text-sm leading-7 text-slate-400">
                        Connect with other developers before starting a
                        conversation. Your network is waiting to grow.
                    </p>

                    <Link
                        to="/connections"
                        className="mt-7 inline-flex rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
                    >
                        Explore connections →
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="relative min-h-[80vh] overflow-hidden bg-[#090c14] px-3 py-6 text-white sm:px-6 sm:py-10">
            {/* Background glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[min(700px,100vw)] -translate-x-1/2 rounded-full bg-violet-600/[0.12] blur-[110px]"
            />

            <div className="relative mx-auto max-w-7xl">
                {/* Heading */}
                <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-3 py-1.5 text-xs font-medium tracking-wide text-violet-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                            DEVELOPER MESSAGING
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Your{" "}
                            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
                                Messages
                            </span>
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Connect, collaborate, and build something
                            amazing together.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
                            <p className="text-xl font-bold text-white">
                                {contacts.length}
                            </p>
                            <p className="text-xs text-slate-500">
                                Connections
                            </p>
                        </div>
                    </div>
                </header>

                {/* Chat application */}
                <section className="grid h-[min(720px,calc(100vh-220px))] min-h-[580px] grid-cols-1 overflow-hidden rounded-3xl border border-white/[0.09] bg-[#101522] shadow-2xl shadow-black/20 md:grid-cols-[290px_minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)]">
                    {/* Sidebar */}
                    <aside
                        className={`${
                            showConversation ? "hidden md:flex" : "flex"
                        } min-h-0 flex-col border-r border-white/[0.07] bg-[#0e131f]`}
                    >
                        {/* Sidebar heading */}
                        <div className="border-b border-white/[0.07] p-5">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-white">
                                        Conversations
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Your connected developers
                                    </p>
                                </div>

                                <span className="rounded-lg border border-violet-400/15 bg-violet-400/[0.08] px-2.5 py-1 text-xs font-semibold text-violet-300">
                                    {contacts.length}
                                </span>
                            </div>

                            {/* Search */}
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-500">
                                    ⌕
                                </span>

                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search people..."
                                    aria-label="Search conversations"
                                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] py-3 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
                                />
                            </div>
                        </div>

                        {/* Contact list */}
                        <div className="flex-1 overflow-y-auto p-3">
                            {filteredContacts.length === 0 ? (
                                <div className="px-3 py-10 text-center">
                                    <p className="text-sm font-medium text-slate-300">
                                        No contacts found
                                    </p>
                                    <p className="mt-2 text-xs text-slate-500">
                                        Try another search.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {filteredContacts.map((contact) => {
                                        const contactId = String(contact._id);
                                        const isActive =
                                            contactId ===
                                            String(activeContactId);

                                        const contactMessages =
                                            messagesByContact[contactId] || [];

                                        const lastMessage =
                                            contactMessages[
                                                contactMessages.length - 1
                                            ];

                                        return (
                                            <button
                                                key={contactId}
                                                type="button"
                                                onClick={() =>
                                                    handleSelectContact(contact)
                                                }
                                                className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                                                    isActive
                                                        ? "border border-violet-400/15 bg-violet-500/[0.12]"
                                                        : "border border-transparent hover:bg-white/[0.04]"
                                                }`}
                                            >
                                                <Avatar
                                                    user={contact}
                                                    size="h-12 w-12"
                                                />

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="truncate text-sm font-semibold text-white">
                                                            {getName(contact)}
                                                        </p>

                                                        {lastMessage && (
                                                            <span className="shrink-0 text-[10px] text-slate-500">
                                                                {getTime(
                                                                    lastMessage.createdAt
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 truncate text-xs text-slate-400">
                                                        {lastMessage
                                                            ? `You: ${lastMessage.text}`
                                                            : "Start a conversation"}
                                                    </p>

                                                    <p className="mt-1 text-[10px] font-medium text-emerald-400">
                                                        Connected developer
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Sidebar footer */}
                        <div className="border-t border-white/[0.07] p-4">
                            <Link
                                to="/connections"
                                className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-xs font-medium text-slate-400 transition hover:border-violet-400/25 hover:text-white"
                            >
                                View all connections
                                <span>→</span>
                            </Link>
                        </div>
                    </aside>

                    {/* Conversation area */}
                    <div
                        className={`${
                            showConversation ? "flex" : "hidden md:flex"
                        } min-h-0 flex-col bg-[#111725]`}
                    >
                        {activeContact ? (
                            <>
                                {/* Chat header */}
                                <div className="flex items-center gap-3 border-b border-white/[0.07] bg-[#111725]/95 px-4 py-4 sm:px-6">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConversation(false)
                                        }
                                        aria-label="Back to conversations"
                                        className="rounded-xl border border-white/10 px-3 py-2 text-slate-300 transition hover:bg-white/[0.05] md:hidden"
                                    >
                                        ←
                                    </button>

                                    <Avatar
                                        user={activeContact}
                                        size="h-11 w-11"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <h2 className="truncate text-sm font-bold text-white sm:text-base">
                                            {getName(activeContact)}
                                        </h2>
                                        <p className="mt-1 text-xs text-emerald-400">
                                            Connected on DevCircle
                                        </p>
                                    </div>

                                    <div className="hidden rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs text-slate-400 sm:block">
                                        Developer connection
                                    </div>
                                </div>

                                {/* Message history */}
                                <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7">
                                    {activeMessages.length === 0 ? (
                                        <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                                            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/15 bg-violet-500/[0.08] text-4xl">
                                                👋
                                            </div>

                                            <h3 className="text-lg font-bold text-white">
                                                Say hello to{" "}
                                                {activeContact.firstName ||
                                                    "your connection"}
                                            </h3>

                                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                                                Every great collaboration
                                                starts with a conversation.
                                                Send the first message!
                                            </p>

                                            {Array.isArray(
                                                activeContact.skills
                                            ) &&
                                                activeContact.skills.length >
                                                    0 && (
                                                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                                                        {activeContact.skills
                                                            .slice(0, 4)
                                                            .map((skill) => (
                                                                <span
                                                                    key={skill}
                                                                    className="rounded-lg border border-violet-400/15 bg-violet-400/[0.07] px-2.5 py-1.5 text-xs text-violet-200"
                                                                >
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                    </div>
                                                )}
                                        </div>
                                    ) : (
                                        <div className="mx-auto flex max-w-3xl flex-col gap-5">
                                            <div className="my-2 flex justify-center">
                                                <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-[10px] text-slate-500">
                                                    Conversation history
                                                </span>
                                            </div>

                                            {activeMessages.map((message) => (
                                                <div
                                                    key={message.id}
                                                    className="flex justify-end"
                                                >
                                                    <div className="max-w-[85%] sm:max-w-[70%]">
                                                        <div className="rounded-2xl rounded-br-md border border-violet-400/20 bg-gradient-to-br from-violet-600 to-indigo-600 px-4 py-3 shadow-lg shadow-violet-950/20">
                                                            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-white">
                                                                {message.text}
                                                            </p>
                                                        </div>

                                                        <p className="mt-1.5 text-right text-[10px] text-slate-500">
                                                            You ·{" "}
                                                            {getTime(
                                                                message.createdAt
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}

                                            <div ref={messagesEndRef} />
                                        </div>
                                    )}
                                </div>

                                {/* Message composer */}
                                <form
                                    onSubmit={handleSendMessage}
                                    className="border-t border-white/[0.07] bg-[#0e131f] p-4 sm:px-6 sm:py-5"
                                >
                                    <div className="flex items-end gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-2 transition focus-within:border-violet-400/40 focus-within:ring-4 focus-within:ring-violet-500/[0.08]">
                                        <textarea
                                            value={draft}
                                            onChange={(event) =>
                                                setDraft(event.target.value)
                                            }
                                            onKeyDown={(event) => {
                                                if (
                                                    event.key === "Enter" &&
                                                    !event.shiftKey
                                                ) {
                                                    event.preventDefault();
                                                    handleSendMessage(event);
                                                }
                                            }}
                                            rows={1}
                                            placeholder="Write a message..."
                                            aria-label="Write a message"
                                            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                                        />

                                        <button
                                            type="submit"
                                            disabled={!draft.trim()}
                                            aria-label="Send message"
                                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-950/30 transition hover:scale-105 hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                className="h-5 w-5"
                                            >
                                                <path
                                                    d="m22 2-7 20-4-9-9-4 20-7Z"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                                <path
                                                    d="M22 2 11 13"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>
                                    </div>

                                    <div className="mt-2 flex items-center justify-between gap-3 px-1">
                                        <p className="text-[10px] text-slate-600">
                                            Enter to send · Shift + Enter for
                                            a new line
                                        </p>

                                        <p className="text-[10px] text-slate-600">
                                            Demo messaging
                                        </p>
                                    </div>
                                </form>
                            </>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/15 bg-violet-500/[0.08] text-4xl">
                                    💬
                                </div>

                                <h2 className="mt-6 text-xl font-bold text-white">
                                    Your chat space
                                </h2>

                                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                                    Select a developer from your conversations
                                    to get started.
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Demo mode notice */}
                <div className="mt-4 flex flex-col items-center justify-center gap-1 text-center">
                    <p className="text-xs text-slate-500">
                        Demo mode: messages are saved only in this browser.
                    </p>
                    <p className="text-[10px] text-slate-600">
                        Real-time messaging requires a backend chat API.
                    </p>
                </div>
            </div>
        </main>
    );
};

export default Chat;

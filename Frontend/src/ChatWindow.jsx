import { useContext, useState } from "react";
import "./ChatWindow.css";
import Chat from "./Chat";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";

const MODEL_OPTIONS = [
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite", desc: "Fastest response" },
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", desc: "Strongest reasoning" },
  { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash", desc: "Balanced fallback" },
];

function ChatWindow() {
  const API_URL = import.meta.env.VITE_BACKEND_URL || "https://ai-gpt-backend.onrender.com";
  const {
    prompt,
    setPrompt,
    setReply,
    currThreadId,
    setCurrThreadId,
    setPrevChats,
    setNewChat,
    setAllThreads,
    selectedModel,
    setSelectedModel,
    setIsSidebarOpen,
  } = useContext(MyContext);

  const [loading, setLoading] = useState(false);
  const [slowWake, setSlowWake] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);

    const getReply = async (customPrompt) => {
    const userMessage = typeof customPrompt === "string" ? customPrompt : prompt;
    if (!userMessage.trim() || loading) return;

    setPrompt("");
    setNewChat(false);
    setErrorMsg("");
    setLoading(true);
    setSlowWake(false);

    const wakeTimer = setTimeout(() => setSlowWake(true), 5000);

    setPrevChats((prev) => [
      ...(prev || []),
      { role: "user", content: userMessage },
    ]);

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage,
        threadId: currThreadId,
        model: selectedModel,
      }),
    };

    try {
      const response = await fetch(`${API_URL}/api/chat`, options);
      const res = await response.json();

      if (!response.ok || !res.reply) {
        throw new Error(res.error || "Unable to reach AI server. Please try again.");
      }

      setReply(res.reply);

      setPrevChats((prev) => [
        ...(prev || []),
        { role: "assistant", content: res.reply, modelUsed: res.modelUsed },
      ]);

      const threadList = await fetch(`${API_URL}/api/thread`);
      const listData = await threadList.json();
      if (Array.isArray(listData)) {
        setAllThreads(
          listData.map((t) => ({
            threadId: t.threadId,
            title: t.title || "Untitled Chat",
          }))
        );
      }
    } catch (err) {
      console.log(err);
      setErrorMsg(err.message || "Something went wrong. Please retry.");
    } finally {
      clearTimeout(wakeTimer);
      setSlowWake(false);
      setLoading(false);
    }
  };

  const handleProfileClick = () => {
    setIsOpen(!isOpen);
    setModelMenuOpen(false);
  };

  const handleResetChat = () => {
    setNewChat(true);
    setPrompt("");
    setReply(null);
    setErrorMsg("");
    setCurrThreadId(uuidv1());
    setPrevChats([]);
    setIsOpen(false);
  };

  const currentModelLabel =
    MODEL_OPTIONS.find((m) => m.id === selectedModel)?.label || "AI GPT";

  return (
    <div className="chatWindow">
      <div className="navbar">
        <div className="navLeft">
          <button
            className="menuBtn"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            aria-label="Toggle sidebar"
          >
            <i className="fa-solid fa-bars"></i>
          </button>

          <span
            className="modelTrigger"
            onClick={() => {
              setModelMenuOpen(!modelMenuOpen);
              setIsOpen(false);
            }}
          >
            AI GPT <span className="modelBadge">{currentModelLabel}</span>{" "}
            <i className="fa-solid fa-chevron-down"></i>
          </span>
        </div>

        <div className="userIconDiv" onClick={handleProfileClick}>
          <span className="userIcon">
            <i className="fa-solid fa-user"></i>
          </span>
        </div>
      </div>

      {modelMenuOpen && (
        <div className="modelDropDown">
          {MODEL_OPTIONS.map((m) => (
            <div
              key={m.id}
              className={`dropDownItem modelOption ${
                selectedModel === m.id ? "activeModel" : ""
              }`}
              onClick={() => {
                setSelectedModel(m.id);
                setModelMenuOpen(false);
              }}
            >
              <div>
                <div className="modelOptionTitle">{m.label}</div>
                <div className="modelOptionDesc">{m.desc}</div>
              </div>
              {selectedModel === m.id && (
                <i className="fa-solid fa-check"></i>
              )}
            </div>
          ))}
        </div>
      )}

      {isOpen && (
        <div className="dropDown">
          <div className="dropDownItem" onClick={handleResetChat}>
            <i className="fa-solid fa-plus"></i> New Chat
          </div>
          <a
            className="dropDownItem"
            href="https://github.com/gsreecharan/ai-gpt"
            target="_blank"
            rel="noreferrer"
            onClick={() => setIsOpen(false)}
          >
            <i className="fa-brands fa-github"></i> GitHub Repo
          </a>
          <a
            className="dropDownItem"
            href="https://linkedin.com/in/gsreecharan"
            target="_blank"
            rel="noreferrer"
            onClick={() => setIsOpen(false)}
          >
            <i className="fa-brands fa-linkedin"></i> LinkedIn Profile
          </a>
        </div>
      )}

      <Chat
        onPromptSelect={getReply}
        loading={loading}
        slowWake={slowWake}
        errorMsg={errorMsg}
      />

      <div className="chatInput">
        <div className="inputBox">
          <input
            placeholder="Ask anything..."
            value={prompt}
            disabled={loading}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => (e.key === "Enter" ? getReply() : null)}
          />
          <div
            id="submit"
            className={prompt.trim() && !loading ? "submitActive" : ""}
            onClick={() => getReply()}
          >
            <i className="fa-solid fa-paper-plane"></i>
          </div>
        </div>
        <p className="info">
          AI GPT uses multi-model Gemini failover. Verify important info.
        </p>
      </div>
    </div>
  );
}

export default ChatWindow;
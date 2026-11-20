import "./Chat.css";
import { useContext, useState, useEffect, useRef } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { PulseLoader } from "react-spinners";

const STARTER_PROMPTS = [
  {
    icon: "fa-brands fa-react",
    title: "Explain React Context API",
    prompt: "Explain React Context API with a concise code example.",
  },
  {
    icon: "fa-solid fa-server",
    title: "Express REST API Middleware",
    prompt: "Write an Express.js error-handling middleware in Node.js with an example.",
  },
  {
    icon: "fa-solid fa-database",
    title: "MongoDB Schema Design",
    prompt: "Explain referencing vs embedding in Mongoose schemas with pros and cons.",
  },
  {
    icon: "fa-solid fa-code",
    title: "Debug Async / Await",
    prompt: "Explain common async/await mistakes in JavaScript and how to fix them.",
  },
];
const extractText = (node) => {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node?.props?.children) return extractText(node.props.children);
  return "";
};

function Chat({ onPromptSelect, loading, slowWake, errorMsg }) {
  const { newChat, prevChats, reply } = useContext(MyContext);
  const [latestReply, setLatestReply] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!reply) {
      setLatestReply(null);
      return;
    }

    const words = reply.split(" ");
    let idx = 0;
    setLatestReply("");

    const interval = setInterval(() => {
      setLatestReply(words.slice(0, idx + 1).join(" "));
      idx++;
      if (idx >= words.length) {
        clearInterval(interval);
      }
    }, 18);

    return () => clearInterval(interval);
  }, [reply]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [prevChats, latestReply, loading]);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="chats">
      <div className="chatsInner">
        {newChat && prevChats.length === 0 && (
          <div className="emptyState">
            <h1>What can I help with today?</h1>
            <p className="emptySubtitle">
              Multi-turn Gemini AI chat with MongoDB persistence & automatic model failover
            </p>
            <div className="starterGrid">
              {STARTER_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  className="starterCard"
                  onClick={() => onPromptSelect(item.prompt)}
                >
                  <i className={item.icon}></i>
                  <span>{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {prevChats?.map((chat, idx) => {
          const isLatestAssistant =
            idx === prevChats.length - 1 &&
            chat.role === "assistant" &&
            latestReply !== null;

          const renderedContent = isLatestAssistant ? latestReply : chat.content;

          return (
            <div
              className={chat.role === "user" ? "userDiv" : "gptDiv"}
              key={idx}
            >
              {chat.role === "user" ? (
                <p className="userMessage">{chat.content}</p>
              ) : (
                <>
                  <ReactMarkdown
                    rehypePlugins={[rehypeHighlight]}
                    components={{
                      pre({ children }) {
                        const codeText = extractText(children);
                        const blockKey = `code-${idx}-${codeText.slice(0, 16)}`;
                        return (
                          <div className="codeBlockWrapper">
                            <button
                              className="copyCodeBtn"
                              onClick={() => handleCopy(codeText, blockKey)}
                            >
                              <i
                                className={
                                  copiedId === blockKey
                                    ? "fa-solid fa-check"
                                    : "fa-regular fa-copy"
                                }
                              ></i>{" "}
                              {copiedId === blockKey ? "Copied" : "Copy code"}
                            </button>
                            <pre>{children}</pre>
                          </div>
                        );
                      },
                    }}
                  >
                    {renderedContent}
                  </ReactMarkdown>

                  <div className="msgActions">
                    <button
                      className="copyMsgBtn"
                      onClick={() => handleCopy(chat.content, `msg-${idx}`)}
                    >
                      <i
                        className={
                          copiedId === `msg-${idx}`
                            ? "fa-solid fa-check"
                            : "fa-regular fa-copy"
                        }
                      ></i>{" "}
                      {copiedId === `msg-${idx}` ? "Copied" : "Copy"}
                    </button>
                    {chat.modelUsed && (
                      <span className="usedModelTag">{chat.modelUsed}</span>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="loadingRow">
            <PulseLoader color="#b4b4b4" size={7} margin={3} />
            <span>
              {slowWake
                ? "Waking up Render server (free tier takes ~30s on first load)..."
                : "Thinking..."}
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="errorBanner">
            <i className="fa-solid fa-circle-exclamation"></i> {errorMsg}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

export default Chat;
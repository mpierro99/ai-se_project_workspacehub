import { useState, type FormEvent } from "react";
import { useAuth } from "../hooks/useAuth";
import type { Comment, User } from "../types/models";
import { formatDateTime } from "../utils/date";

interface TaskCommentsProps {
  taskId: string;
  users: User[];
}

const buildMockComments = (taskId: string, users: User[]): Comment[] => {
  const [firstUser, secondUser] = users;

  return [
    {
      _id: "mock-comment-3",
      organizationId: firstUser?.organizationId ?? "mock-org",
      taskId,
      authorId: firstUser?._id ?? "mock-user-1",
      content:
        "Let's start with the sidebar routes since they get the most traffic.",
      createdAt: "2026-12-16T15:00:00.000Z",
      updatedAt: "2026-12-16T15:00:00.000Z",
    },
    {
      _id: "mock-comment-2",
      organizationId: firstUser?.organizationId ?? "mock-org",
      taskId,
      authorId: secondUser?._id ?? "mock-user-2",
      content: "I can pull the analytics on which routes are unused.",
      createdAt: "2026-12-16T14:00:00.000Z",
      updatedAt: "2026-12-16T14:00:00.000Z",
    },
    {
      _id: "mock-comment-1",
      organizationId: firstUser?.organizationId ?? "mock-org",
      taskId,
      authorId: "deleted-user-id",
      content: "I flagged a few broken links here before I left.",
      createdAt: "2026-12-16T13:00:00.000Z",
      updatedAt: "2026-12-16T13:00:00.000Z",
    },
  ];
};

export const TaskComments = ({ taskId, users }: TaskCommentsProps) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState<Comment[]>(() =>
    buildMockComments(taskId, users),
  );
  const [content, setContent] = useState("");

  const getAuthorName = (authorId: string) => {
    const author = users.find((candidate) => candidate._id === authorId);

    if (!author) {
      return "Unknown user";
    }

    return `${author.firstName} ${author.lastName}`;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedContent = content.trim();
    if (!trimmedContent) {
      return;
    }

    const now = new Date().toISOString();
    const newComment: Comment = {
      _id: `mock-comment-${Date.now()}`,
      organizationId: user?.organizationId ?? "mock-org",
      taskId,
      authorId: user?._id ?? "unknown",
      content: trimmedContent,
      createdAt: now,
      updatedAt: now,
    };

    setComments((current) => [newComment, ...current]);
    setContent("");
  };

  return (
    <>
      <button
        className="rounded-[10px] bg-panel px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-200 active:bg-slate-300"
        onClick={() => setIsExpanded((current) => !current)}
        type="button"
      >
        {isExpanded ? "Hide Comments" : `Show Comments (${comments.length})`}
      </button>
      {isExpanded ? (
        <div className="mt-4 basis-full space-y-4 rounded-2xl border border-slate-200 p-4">
          <form className="flex flex-wrap gap-3" onSubmit={handleSubmit}>
            <input
              className="flex-1 rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 placeholder:text-[#94A3B880]"
              onChange={(event) => setContent(event.target.value)}
              placeholder="Add a comment"
              value={content}
            />
            <button
              className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!content.trim()}
              type="submit"
            >
              Post comment
            </button>
          </form>
          {comments.length ? (
            <ul className="space-y-3">
              {comments.map((comment) => (
                <li
                  className="rounded-2xl border border-slate-200 px-4 py-3"
                  key={comment._id}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">
                      {getAuthorName(comment.authorId)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDateTime(comment.createdAt)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {comment.content}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No comments yet.</p>
          )}
        </div>
      ) : null}
    </>
  );
};

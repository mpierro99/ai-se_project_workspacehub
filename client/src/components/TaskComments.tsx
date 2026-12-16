import { useState, type FormEvent } from "react";
import { commentService } from "../services/commentService";
import type { Comment, User } from "../types/models";
import { formatDateTime } from "../utils/date";

interface TaskCommentsProps {
  taskId: string;
  users: User[];
  commentCount: number;
}

export const TaskComments = ({
  taskId,
  users,
  commentCount,
}: TaskCommentsProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const displayedCount = hasLoaded ? comments.length : commentCount;

  const getAuthorName = (authorId: string) => {
    const author = users.find((candidate) => candidate._id === authorId);

    if (!author) {
      return "Unknown user";
    }

    return `${author.firstName} ${author.lastName}`;
  };

  const loadComments = async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const nextComments = await commentService.list(taskId);
      setComments(nextComments);
      setHasLoaded(true);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Unable to load comments",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    const nextExpanded = !isExpanded;
    setIsExpanded(nextExpanded);

    if (nextExpanded && !hasLoaded && !loading) {
      void loadComments();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedContent = content.trim();
    if (!trimmedContent) {
      return;
    }

    setSaving(true);
    setCreateError(null);

    try {
      const comment = await commentService.create(taskId, {
        content: trimmedContent,
      });
      setComments((current) => [comment, ...current]);
      setContent("");
    } catch (error) {
      setCreateError(
        error instanceof Error ? error.message : "Unable to post comment",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        className="rounded-[10px] bg-panel px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-200 active:bg-slate-300"
        onClick={handleToggle}
        type="button"
      >
        {isExpanded ? "Hide Comments" : `Show Comments (${displayedCount})`}
      </button>
      {isExpanded ? (
        <div className="mt-4 basis-full space-y-4 rounded-2xl border border-slate-200 p-4">
          {loading ? (
            <p className="text-sm text-slate-500">Loading comments...</p>
          ) : loadError ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-danger">{loadError}</p>
              <button
                className="rounded-[10px] bg-panel px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-200 active:bg-slate-300"
                onClick={() => void loadComments()}
                type="button"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <form
                className="space-y-2"
                onSubmit={(event) => void handleSubmit(event)}
              >
                <div className="flex flex-wrap gap-3">
                  <input
                    className="flex-1 rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 placeholder:text-[#94A3B880]"
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Add a comment"
                    value={content}
                  />
                  <button
                    className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={saving || !content.trim()}
                    type="submit"
                  >
                    {saving ? "Posting..." : "Post comment"}
                  </button>
                </div>
                {createError ? (
                  <p className="text-sm text-danger">{createError}</p>
                ) : null}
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
            </>
          )}
        </div>
      ) : null}
    </>
  );
};

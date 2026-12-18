import { useState, type FormEvent } from "react";
import { useAuth } from "../hooks/useAuth";
import { commentService } from "../services/commentService";
import type { Comment, User } from "../types/models";
import { formatDateTime } from "../utils/date";
import { canManageComment } from "../utils/permissions";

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
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [savingCommentId, setSavingCommentId] = useState<string | null>(null);
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>(
    {},
  );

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

  const setCommentError = (commentId: string, message: string) => {
    setCommentErrors((current) => ({ ...current, [commentId]: message }));
  };

  const startEditing = (comment: Comment) => {
    setEditingCommentId(comment._id);
    setEditingContent(comment.content);
    setCommentError(comment._id, "");
  };

  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditingContent("");
  };

  const handleSaveEdit = async (commentId: string) => {
    const trimmedContent = editingContent.trim();
    if (!trimmedContent) {
      return;
    }

    setSavingCommentId(commentId);
    setCommentError(commentId, "");

    try {
      const updatedComment = await commentService.update(taskId, commentId, {
        content: trimmedContent,
      });
      setComments((current) =>
        current.map((comment) =>
          comment._id === commentId ? updatedComment : comment,
        ),
      );
      cancelEditing();
    } catch (error) {
      setCommentError(
        commentId,
        error instanceof Error ? error.message : "Unable to update comment",
      );
    } finally {
      setSavingCommentId(null);
    }
  };

  const handleDelete = async (commentId: string) => {
    setSavingCommentId(commentId);
    setCommentError(commentId, "");

    try {
      await commentService.delete(taskId, commentId);
      setComments((current) =>
        current.filter((comment) => comment._id !== commentId),
      );
      if (editingCommentId === commentId) {
        cancelEditing();
      }
    } catch (error) {
      setCommentError(
        commentId,
        error instanceof Error ? error.message : "Unable to delete comment",
      );
    } finally {
      setSavingCommentId(null);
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
                  {comments.map((comment) => {
                    const canManage = canManageComment(user, comment);
                    const isEditing = editingCommentId === comment._id;
                    const isBusy = savingCommentId === comment._id;

                    return (
                      <li
                        className="rounded-2xl border border-slate-200 px-4 py-3"
                        key={comment._id}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-ink">
                            {getAuthorName(comment.authorId)}
                          </p>
                          <div className="flex items-baseline gap-3">
                            <p className="text-xs text-slate-500">
                              {formatDateTime(comment.createdAt)}
                            </p>
                            {canManage && !isEditing ? (
                              <>
                                <button
                                  className="text-xs font-medium text-ink transition hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                                  disabled={isBusy}
                                  onClick={() => startEditing(comment)}
                                  type="button"
                                >
                                  Edit
                                </button>
                                <button
                                  className="text-xs font-medium text-danger transition hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                                  disabled={isBusy}
                                  onClick={() => void handleDelete(comment._id)}
                                  type="button"
                                >
                                  Delete
                                </button>
                              </>
                            ) : null}
                          </div>
                        </div>
                        {isEditing ? (
                          <div className="mt-2 flex flex-wrap gap-3">
                            <input
                              className="flex-1 rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-2"
                              onChange={(event) =>
                                setEditingContent(event.target.value)
                              }
                              value={editingContent}
                            />
                            <button
                              className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={isBusy || !editingContent.trim()}
                              onClick={() => void handleSaveEdit(comment._id)}
                              type="button"
                            >
                              {isBusy ? "Saving..." : "Save"}
                            </button>
                            <button
                              className="rounded-[10px] px-4 py-2 text-sm font-normal text-ink transition hover:bg-slate-100 active:opacity-70"
                              onClick={cancelEditing}
                              type="button"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="mt-1 text-sm text-slate-600">
                            {comment.content}
                          </p>
                        )}
                        {commentErrors[comment._id] ? (
                          <p className="mt-2 text-sm text-danger">
                            {commentErrors[comment._id]}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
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

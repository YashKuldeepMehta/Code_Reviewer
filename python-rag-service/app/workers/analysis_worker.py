from app.github.github_client import GithubClient
from app.retrieval.semantic_retriever import SemanticRetriever
from app.retrieval.context_merger import ContextMerger
from app.llm.prompt_builder import PromptBuilder
from app.llm.llm_client import LLMClient
from app.schemas.report_response import ReportResponse, FileReview, Issue

REVIEWABLE_STATUSES = {"added", "modified", "renamed"}


def review_single_file(
    filename: str, status: str, code: str, patch: str, repository_id: str, top_k: int
) -> FileReview:
    print(f"Reviewing file: {filename}")

    retrieved_chunks = SemanticRetriever.retrieve(
        query_code=code,
        file_path=filename,
        repository_id=repository_id,
        patch=patch,
        top_k=top_k,
    )
    print("\n")
    print(retrieved_chunks)
    context = ContextMerger.merge(retrieved_chunks)
    referenced_ids = ContextMerger.referenced_chunk_ids(retrieved_chunks)

    system_prompt = PromptBuilder.build_file_system_prompt()
    user_prompt = PromptBuilder.build_file_user_prompt(filename, status, code, patch, context)
    print("\n")
    print(user_prompt)

    llm_output = LLMClient.review(system_prompt, user_prompt)

    issues = [
        Issue(
            severity=issue.get("severity", "low"),
            category=issue.get("category", "Best Practices"),
            title=issue.get("title", ""),
            description=issue.get("description", ""),
            suggestion=issue.get("suggestion"),
            suggestedCode=issue.get("suggestedCode"),
            startLine=issue.get("startLine"),
            endLine=issue.get("endLine"),
        )
        for issue in llm_output.get("issues", [])
    ]

    return FileReview(
        filename=filename,
        status=status,
        score=llm_output.get("score", 0),
        summary=llm_output.get("summary", ""),
        strengths=llm_output.get("strengths", []),
        suggestions=llm_output.get("suggestions", []),
        issues=issues,
        referencedChunks=referenced_ids,
    )



def build_pr_summary(file_reviews: list) -> dict:
    lines = [f"- {fr.filename} (score: {fr.score}): {fr.summary}" for fr in file_reviews]
    file_reviews_text = "\n".join(lines)

    system_prompt = PromptBuilder.build_pr_summary_system_prompt()
    user_prompt = PromptBuilder.build_pr_summary_user_prompt(file_reviews_text)

    try:
        return LLMClient.review(system_prompt, user_prompt)
    except Exception as e:
        print(f"Failed to generate PR-level summary: {e}")
        return {
            "overallSummary": "PR-level summary could not be generated due to an error",
            "overallRecommendations": [],
        }



def process_analysis(req_data: dict) -> dict:
    user_id = req_data["user_id"]
    repository_id = req_data["repository_id"]
    pull_request_id = req_data["pull_request_id"]
    owner = req_data["owner"]
    repo_name = req_data["repo_name"]
    github_access_token = req_data["github_access_token"]
    pr_number = req_data["pr_number"]
    head_sha = req_data["head_sha"]
    top_k = req_data.get("top_k", 5)

    print(f"Starting analysis for PR #{pr_number} in {owner}/{repo_name}")

    github_client = GithubClient(github_access_token)
    pr_files = github_client.get_pull_request_files(owner, repo_name, pr_number)

    file_reviews = []

    for idx, pr_file in enumerate(pr_files, start=1):
        filename = pr_file["filename"]
        status = pr_file["status"]
        patch = pr_file.get("patch", "")
        print(f"[{idx}/{len(pr_files)}] {filename} ({status})")

        if status not in REVIEWABLE_STATUSES:
            print(f"Skipping {filename} — status '{status}' has no content to review.")
            file_reviews.append(FileReview(
                filename=filename, status=status, score=0,
                summary=f"File status '{status}' — no review performed.",
                strengths=[], suggestions=[], issues=[], referencedChunks=[],
            ))
            continue

        try:
            code = github_client.get_file_content_at_ref(owner, repo_name, filename, head_sha)
            file_review = review_single_file(filename, status, code, patch, repository_id, top_k)
            file_reviews.append(file_review)
        except Exception as e:
            print(f"Failed to review {filename}: {e}")
            file_reviews.append(FileReview(
                filename=filename, status=status, score=0,
                summary=f"Review failed for this file: {e}",
                strengths=[], suggestions=[], issues=[], referencedChunks=[],
            ))

    total_issues = sum(len(fr.issues) for fr in file_reviews)
    scored_reviews = [fr for fr in file_reviews if fr.status in REVIEWABLE_STATUSES]
    overall_score = (
        round(sum(fr.score for fr in scored_reviews) / len(scored_reviews))
        if scored_reviews else 0
    )

    print("Generating PR-level summary...")
    pr_summary = build_pr_summary(file_reviews)

    report = ReportResponse(
        userId=user_id, repositoryId=repository_id, pullRequestId=pull_request_id,
        overallScore=overall_score,
        overallSummary=pr_summary.get("overallSummary", ""),
        overallRecommendations=pr_summary.get("overallRecommendations", []),
        totalFiles=len(file_reviews), totalIssues=total_issues, files=file_reviews,
    )

    print(f"Analysis complete. {total_issues} issue(s) across {len(file_reviews)} file(s). Overall score: {overall_score}")
    return report.model_dump()
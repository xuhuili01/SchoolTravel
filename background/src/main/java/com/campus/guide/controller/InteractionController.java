package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.dto.CommentDTO;
import com.campus.guide.dto.TimelineItemDTO;
import com.campus.guide.entity.Comment;
import com.campus.guide.entity.Post;
import com.campus.guide.service.InteractionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/interaction")
public class InteractionController {

    @Autowired
    private InteractionService interactionService;

    @PostMapping("/post/create")
    public Result<Post> createPost(@RequestHeader(value = "userId", required = false) Long userId, @RequestBody Post post) {
        requireLogin(userId);
        post.setUserId(userId);
        Post result = interactionService.createPost(post);
        return Result.success("发布成功", result);
    }

    @GetMapping("/post/list")
    public Result<List<Post>> getPostList(@RequestParam(required = false) String type,
                                         @RequestParam(required = false) Long userId) {
        List<Post> list = interactionService.getPostList(type, userId);
        return Result.success(list);
    }

    @GetMapping("/post/{id}")
    public Result<Post> getPost(@PathVariable Long id) {
        Post post = interactionService.getPostById(id);
        return Result.success(post);
    }

    @PostMapping("/comment/create")
    public Result<Comment> createComment(@RequestHeader(value = "userId", required = false) Long userId, @RequestBody Comment comment) {
        requireLogin(userId);
        comment.setUserId(userId);
        Comment result = interactionService.createComment(comment);
        return Result.success("评论成功", result);
    }

    @GetMapping("/comment/list/{postId}")
    public Result<List<CommentDTO>> getComments(@PathVariable Long postId) {
        List<CommentDTO> comments = interactionService.getCommentsByPostId(postId);
        return Result.success(comments);
    }

    @PostMapping("/like")
    public Result<?> toggleLike(@RequestHeader(value = "userId", required = false) Long userId,
                               @RequestParam String targetType,
                               @RequestParam Long targetId) {
        requireLogin(userId);
        interactionService.toggleLike(userId, targetType, targetId);
        return Result.success("操作成功");
    }

    @PostMapping("/bookmark")
    public Result<?> toggleBookmark(@RequestHeader(value = "userId", required = false) Long userId,
                                   @RequestParam Long postId) {
        requireLogin(userId);
        interactionService.toggleBookmark(userId, postId);
        return Result.success("操作成功");
    }

    @GetMapping("/like/status")
    public Result<Map<String, Boolean>> getLikeStatus(@RequestHeader(value = "userId", required = false) Long userId,
                                                      @RequestParam String targetType,
                                                      @RequestParam Long targetId) {
        requireLogin(userId);
        boolean isLiked = interactionService.isLiked(userId, targetType, targetId);
        Map<String, Boolean> result = new HashMap<>();
        result.put("isLiked", isLiked);
        return Result.success(result);
    }

    @GetMapping("/bookmark/status")
    public Result<Map<String, Boolean>> getBookmarkStatus(@RequestHeader(value = "userId", required = false) Long userId,
                                                          @RequestParam Long postId) {
        requireLogin(userId);
        boolean isBookmarked = interactionService.isBookmarked(userId, postId);
        Map<String, Boolean> result = new HashMap<>();
        result.put("isBookmarked", isBookmarked);
        return Result.success(result);
    }

    @DeleteMapping("/post/{id}")
    public Result<?> deletePost(@RequestHeader(value = "userId", required = false) Long userId, @PathVariable Long id) {
        requireLogin(userId);
        interactionService.deletePost(userId, id);
        return Result.success("删除成功");
    }

    @PutMapping("/post/{id}")
    public Result<Post> updatePost(@RequestHeader(value = "userId", required = false) Long userId, @PathVariable Long id, @RequestBody Post post) {
        requireLogin(userId);
        post.setId(id);
        Post result = interactionService.updatePost(userId, post);
        return Result.success("更新成功", result);
    }

    @GetMapping("/user/likes")
    public Result<List<Post>> getUserLikes(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        List<Post> list = interactionService.getUserLikedPosts(userId);
        return Result.success(list);
    }

    @GetMapping("/user/bookmarks")
    public Result<List<Post>> getUserBookmarks(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        List<Post> list = interactionService.getUserBookmarkedPosts(userId);
        return Result.success(list);
    }

    @GetMapping("/user/posts")
    public Result<List<Post>> getUserPosts(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        List<Post> list = interactionService.getUserPosts(userId);
        return Result.success(list);
    }

    @GetMapping("/post/detail/{id}")
    public Result<Map<String, Object>> getPostDetail(@RequestHeader(value = "userId", required = false) Long userId, @PathVariable Long id) {
        Map<String, Object> detail = interactionService.getPostDetailWithStatus(userId, id);
        return Result.success(detail);
    }

    @GetMapping("/user/timeline")
    public Result<List<TimelineItemDTO>> getUserTimeline(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        List<TimelineItemDTO> timeline = interactionService.getUserTimeline(userId);
        return Result.success(timeline);
    }

    private void requireLogin(Long userId) {
        if (userId == null) {
            throw new BusinessException(401, "未登录");
        }
    }
}


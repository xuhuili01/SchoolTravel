package com.campus.guide.service;

import com.campus.guide.common.Constants;
import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.*;
import com.campus.guide.mapper.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import com.campus.guide.dto.CommentDTO;
import com.campus.guide.dto.TimelineItemDTO;
import com.campus.guide.websocket.PostCountsWebSocketHandler;

@Slf4j
@Service
public class InteractionService {

    private final PostMapper postMapper;
    private final CommentMapper commentMapper;
    private final LikeRecordMapper likeRecordMapper;
    private final BookmarkMapper bookmarkMapper;
    private final PointsService pointsService;
    private final PostCountsWebSocketHandler postCountsWebSocketHandler;

    public InteractionService(PostMapper postMapper, CommentMapper commentMapper,
                            LikeRecordMapper likeRecordMapper, BookmarkMapper bookmarkMapper,
                            PointsService pointsService,
                            PostCountsWebSocketHandler postCountsWebSocketHandler) {
        this.postMapper = postMapper;
        this.commentMapper = commentMapper;
        this.likeRecordMapper = likeRecordMapper;
        this.bookmarkMapper = bookmarkMapper;
        this.pointsService = pointsService;
        this.postCountsWebSocketHandler = postCountsWebSocketHandler;
    }

    @Transactional
    public Post createPost(Post post) {
        postMapper.insert(post);
        
        // 根据类型给予积分
        if (Constants.POST_TYPE_TEXT.equals(post.getType())) {
            pointsService.addPoints(post.getUserId(), Constants.POINTS_ACTION_POST, Constants.POINTS_POST, "发布游记");
        } else if (Constants.POST_TYPE_VIDEO.equals(post.getType())) {
            pointsService.addPoints(post.getUserId(), Constants.POINTS_ACTION_VIDEO, Constants.POINTS_VIDEO, "发布视频");
        }
        
        return post;
    }

    public List<Post> getPostList(String type, Long userId) {
        return postMapper.selectList(type, userId);
    }

    public Post getPostById(Long id) {
        Post post = postMapper.selectById(id);
        if (post != null) {
            postMapper.incrementViewCount(id);
        }
        return post;
    }

    @Transactional
    public Comment createComment(Comment comment) {
        commentMapper.insert(comment);
        postMapper.incrementCommentCount(comment.getPostId());
        
        // 给予积分
        pointsService.addPoints(comment.getUserId(), Constants.POINTS_ACTION_COMMENT, 
                               Constants.POINTS_COMMENT, "评论互动");
        
        return comment;
    }

    public List<CommentDTO> getCommentsByPostId(Long postId) {
        return commentMapper.selectDTOByPostId(postId);
    }

    @Transactional
    public void toggleLike(Long userId, String targetType, Long targetId) {
        LikeRecord likeRecord = likeRecordMapper.selectByUserAndTarget(userId, targetType, targetId);
        
        if (likeRecord != null) {
            // 取消点赞
            likeRecordMapper.delete(userId, targetType, targetId);
            if (Constants.LIKE_TARGET_POST.equals(targetType)) {
                postMapper.decrementLikeCount(targetId);
            }
        } else {
            // 点赞
            LikeRecord newLike = new LikeRecord();
            newLike.setUserId(userId);
            newLike.setTargetType(targetType);
            newLike.setTargetId(targetId);
            likeRecordMapper.insert(newLike);
            
            if (Constants.LIKE_TARGET_POST.equals(targetType)) {
                postMapper.incrementLikeCount(targetId);
                // 给予积分
                pointsService.addPoints(userId, Constants.POINTS_ACTION_LIKE, 
                                       Constants.POINTS_LIKE, "点赞内容");
            }
        }

        if (Constants.LIKE_TARGET_POST.equals(targetType)) {
            int likeCount = likeRecordMapper.countByTarget(Constants.LIKE_TARGET_POST, targetId);
            int bookmarkCount = bookmarkMapper.countByPostId(targetId);
            postCountsWebSocketHandler.broadcast(Map.of(
                    "type", "postCounts",
                    "postId", targetId,
                    "likeCount", likeCount,
                    "bookmarkCount", bookmarkCount
            ));
        }
    }

    @Transactional
    public void toggleBookmark(Long userId, Long postId) {
        Bookmark bookmark = bookmarkMapper.selectByUserAndPost(userId, postId);
        
        if (bookmark != null) {
            bookmarkMapper.delete(userId, postId);
        } else {
            Bookmark newBookmark = new Bookmark();
            newBookmark.setUserId(userId);
            newBookmark.setPostId(postId);
            bookmarkMapper.insert(newBookmark);
        }

        int likeCount = likeRecordMapper.countByTarget(Constants.LIKE_TARGET_POST, postId);
        int bookmarkCount = bookmarkMapper.countByPostId(postId);
        postCountsWebSocketHandler.broadcast(Map.of(
                "type", "postCounts",
                "postId", postId,
                "likeCount", likeCount,
                "bookmarkCount", bookmarkCount
        ));
    }

    public boolean isLiked(Long userId, String targetType, Long targetId) {
        return likeRecordMapper.selectByUserAndTarget(userId, targetType, targetId) != null;
    }

    public boolean isBookmarked(Long userId, Long postId) {
        return bookmarkMapper.selectByUserAndPost(userId, postId) != null;
    }

    @Transactional
    public void deletePost(Long userId, Long id) {
        Post post = postMapper.selectById(id);
        if (post == null) {
            throw new BusinessException("帖子不存在");
        }
        if (!post.getUserId().equals(userId)) {
            throw new BusinessException("无权限删除此帖子");
        }
        postMapper.delete(id);
    }

    public Post updatePost(Long userId, Post post) {
        Post existingPost = postMapper.selectById(post.getId());
        if (existingPost == null) {
            throw new BusinessException("帖子不存在");
        }
        if (!existingPost.getUserId().equals(userId)) {
            throw new BusinessException("无权限修改此帖子");
        }
        postMapper.update(post);
        return postMapper.selectById(post.getId());
    }

    public List<Post> getUserLikedPosts(Long userId) {
        List<LikeRecord> likes = likeRecordMapper.selectByUserId(userId);
        return likes.stream()
                .filter(like -> Constants.LIKE_TARGET_POST.equals(like.getTargetType()))
                .map(like -> postMapper.selectById(like.getTargetId()))
                .filter(post -> post != null)
                .collect(java.util.stream.Collectors.toList());
    }

    public List<Post> getUserBookmarkedPosts(Long userId) {
        List<Bookmark> bookmarks = bookmarkMapper.selectByUserId(userId);
        return bookmarks.stream()
                .map(bookmark -> postMapper.selectById(bookmark.getPostId()))
                .filter(post -> post != null)
                .collect(java.util.stream.Collectors.toList());
    }

    public List<Post> getUserPosts(Long userId) {
        return postMapper.selectList(null, userId);
    }

    public Map<String, Object> getPostDetailWithStatus(Long userId, Long postId) {
        Post post = postMapper.selectById(postId);
        if (post == null) {
            throw new BusinessException("帖子不存在");
        }
        postMapper.incrementViewCount(postId);
        
        Map<String, Object> result = new java.util.HashMap<>();
        result.put("post", post);
        
        // 统计收藏数
        int bookmarkCount = bookmarkMapper.countByPostId(postId);
        result.put("bookmarkCount", bookmarkCount);
        
        if (userId != null) {
            result.put("isLiked", isLiked(userId, Constants.LIKE_TARGET_POST, postId));
            result.put("isBookmarked", isBookmarked(userId, postId));
        } else {
            result.put("isLiked", false);
            result.put("isBookmarked", false);
        }
        
        return result;
    }

    public List<TimelineItemDTO> getUserTimeline(Long userId) {
        List<TimelineItemDTO> timeline = new ArrayList<>();

        // 1. 获取用户点赞记录
        List<LikeRecord> likes = likeRecordMapper.selectByUserId(userId);
        for (LikeRecord like : likes) {
            if (Constants.LIKE_TARGET_POST.equals(like.getTargetType())) {
                Post post = postMapper.selectById(like.getTargetId());
                if (post != null) {
                    TimelineItemDTO item = new TimelineItemDTO();
                    item.setType("like");
                    item.setId(like.getId());
                    item.setPostId(post.getId());
                    item.setPostTitle(post.getTitle());
                    item.setContent(post.getContent());
                    item.setCreateTime(like.getCreateTime());
                    timeline.add(item);
                }
            }
        }

        // 2. 获取用户收藏记录
        List<Bookmark> bookmarks = bookmarkMapper.selectByUserId(userId);
        for (Bookmark bookmark : bookmarks) {
            Post post = postMapper.selectById(bookmark.getPostId());
            if (post != null) {
                TimelineItemDTO item = new TimelineItemDTO();
                item.setType("bookmark");
                item.setId(bookmark.getId());
                item.setPostId(post.getId());
                item.setPostTitle(post.getTitle());
                item.setContent(post.getContent());
                item.setCreateTime(bookmark.getCreateTime());
                timeline.add(item);
            }
        }

        // 3. 获取用户评论记录
        List<Comment> comments = commentMapper.selectByUserId(userId);
        for (Comment comment : comments) {
            Post post = postMapper.selectById(comment.getPostId());
            if (post != null) {
                TimelineItemDTO item = new TimelineItemDTO();
                item.setType("comment");
                item.setId(comment.getId());
                item.setPostId(post.getId());
                item.setPostTitle(post.getTitle());
                item.setContent(comment.getContent());
                item.setCreateTime(comment.getCreateTime());
                timeline.add(item);
            }
        }

        // 4. 获取用户发帖记录
        List<Post> posts = postMapper.selectList(null, userId);
        for (Post post : posts) {
            TimelineItemDTO item = new TimelineItemDTO();
            item.setType("post");
            item.setId(post.getId());
            item.setPostId(post.getId());
            item.setPostTitle(post.getTitle());
            item.setContent(post.getContent());
            item.setCreateTime(post.getCreateTime());
            timeline.add(item);
        }

        // 按时间倒序排序
        timeline.sort(Comparator.comparing(TimelineItemDTO::getCreateTime).reversed());

        return timeline;
    }
}


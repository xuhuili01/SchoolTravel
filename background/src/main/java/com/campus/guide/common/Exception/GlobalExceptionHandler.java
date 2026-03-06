package com.campus.guide.common.Exception;

import com.campus.guide.common.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.jdbc.BadSqlGrammarException;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public Result<?> handleBusinessException(BusinessException e) {
        log.error("业务异常: {}", e.getMessage());
        return Result.error(e.getCode(), e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<?> handleValidationException(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldError() != null ?
                e.getBindingResult().getFieldError().getDefaultMessage() : "参数验证失败";
        log.error("参数验证异常: {}", message);
        return Result.error(400, message);
    }

    @ExceptionHandler(BindException.class)
    public Result<?> handleBindException(BindException e) {
        String message = e.getBindingResult().getFieldError() != null ?
                e.getBindingResult().getFieldError().getDefaultMessage() : "参数绑定失败";
        log.error("参数绑定异常: {}", message);
        return Result.error(400, message);
    }

    @ExceptionHandler({CannotGetJdbcConnectionException.class})
    public Result<?> handleDbConnectionException(CannotGetJdbcConnectionException e) {
        log.error("数据库连接失败: {}", e.getMessage());
        return Result.error(500, "数据库连接失败：请检查 MySQL 是否启动，以及 DB_URL/DB_USERNAME/DB_PASSWORD 配置，并确保已执行 schema.sql 初始化表结构");
    }

    @ExceptionHandler({BadSqlGrammarException.class})
    public Result<?> handleBadSqlGrammar(BadSqlGrammarException e) {
        log.error("SQL执行失败: {}", e.getMessage(), e);
        return Result.error(500, "数据库表结构或SQL异常：请确认已执行 schema.sql，且数据库表与字段与代码一致");
    }

    @ExceptionHandler(DataAccessException.class)
    public Result<?> handleDataAccessException(DataAccessException e) {
        String root = rootMessage(e);
        log.error("数据库访问异常: {}", root, e);

        String lower = root.toLowerCase();
        if (lower.contains("access denied")) {
            return Result.error(500, "数据库账号或密码错误：请检查 DB_USERNAME/DB_PASSWORD（或 .env）是否正确");
        }
        if (lower.contains("unknown database")) {
            return Result.error(500, "数据库不存在：请先创建数据库 campus_tour（或修改 DB_URL 指向正确的库）");
        }
        if (lower.contains("doesn't exist") || lower.contains("does not exist")) {
            return Result.error(500, "数据库表不存在：请执行 src/main/resources/db/schema.sql 初始化表结构");
        }
        if (lower.contains("communications link failure")
                || lower.contains("connection refused")
                || lower.contains("could not create connection")
                || lower.contains("connect timed out")) {
            return Result.error(500, "无法连接数据库：请确认 MySQL 已启动，且 DB_URL 主机/端口可达");
        }

        return Result.error(500, "数据库访问异常：请检查 MySQL 连接与表结构（schema.sql）。详细原因：" + root);
    }

    @ExceptionHandler(Exception.class)
    public Result<?> handleException(Exception e) {
        log.error("系统异常: ", e);
        return Result.error("系统异常，请稍后重试");
    }

    private String rootMessage(Throwable t) {
        Throwable cur = t;
        Throwable next = t.getCause();
        while (next != null && next != cur) {
            cur = next;
            next = cur.getCause();
        }
        String msg = cur.getMessage();
        return (msg == null || msg.isBlank()) ? cur.getClass().getSimpleName() : msg;
    }
}



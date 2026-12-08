package com.expensetracker.backend.controller;

import com.expensetracker.backend.entity.Transaction;
import com.expensetracker.backend.service.TransactionService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping("/{userId}")
    public ResponseEntity<?> addTransaction(
            @PathVariable Long userId,
            @RequestBody Map<String, String> data) {

        try {
            Transaction transaction = new Transaction();

            transaction.setName(data.get("name"));
            transaction.setAmount(new BigDecimal(data.get("amount")));
            transaction.setCategory(data.get("category"));
            transaction.setType(data.get("type"));
            transaction.setTransactionDate(
                    LocalDate.parse(data.get("transactionDate"))
            );

            Transaction saved = transactionService.addTransaction(
                    transaction, userId
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Transaction added successfully",
                    "id", saved.getId()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

    @GetMapping("/{userId}")
    public List<Transaction> getTransactions(@PathVariable Long userId) {
        return transactionService.getTransactions(userId);
    }
}
package com.financetracker;

import java.sql.*;

public class App {
    // Reads DB credentials from environment variables for safety
    private static final String HOST = System.getenv().getOrDefault("PG_HOST", "127.0.0.1");
    private static final String PORT = System.getenv().getOrDefault("PG_PORT", "5432");
    private static final String DB   = System.getenv().getOrDefault("PG_DB", "mydb");
    private static final String USER = System.getenv().getOrDefault("PG_USER", "myuser");
    private static final String PASS = System.getenv().getOrDefault("PG_PASS", "passwd");

    public static void main(String[] args) {
        String url = String.format("jdbc:postgresql://%s:%s/%s", HOST, PORT, DB);

        try (Connection conn = DriverManager.getConnection(url, USER, PASS)) {
            System.out.println("Connected to PostgreSQL: " + url);

            // insert sample (use prepared statement)
            String insertSql = "INSERT INTO users (username) VALUES (?) ON CONFLICT (username) DO NOTHING RETURNING id";
            try (PreparedStatement pst = conn.prepareStatement(insertSql)) {
                pst.setString(1, "alice");
                try (ResultSet rs = pst.executeQuery()) {
                    if (rs.next()) {
                        System.out.println("Inserted id=" + rs.getInt(1));
                    } else {
                        System.out.println("Insert skipped (user may already exist).");
                    }
                }
            }

            // query
            String q = "SELECT id, username FROM users ORDER BY id";
            try (PreparedStatement pst = conn.prepareStatement(q);
                 ResultSet rs = pst.executeQuery()) {
                System.out.println("Users:");
                while (rs.next()) {
                    System.out.printf("id=%d user=%s",
                            rs.getInt("id"), rs.getString("username"));
                }
            }

        } catch (SQLException e) {
            System.err.println("DB error: " + e.getMessage());
            e.printStackTrace();
        }
    }
}

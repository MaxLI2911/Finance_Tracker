package com.financetracker;

import java.math.BigDecimal;
import java.sql.*;

import org.hibernate.SessionFactory;
import org.hibernate.exception.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.financetracker.dao.HibernateUtil;
import com.financetracker.dao.PaymentDao;
import com.financetracker.dao.TagDao;
import com.financetracker.dao.UserDao;
import com.financetracker.model.Payment;
import com.financetracker.model.Tag;
import com.financetracker.model.User;

public class App {
    private static final Logger log = LoggerFactory.getLogger(App.class);
    // Reads DB credentials from environment variables for safety
    private static final String HOST = System.getenv().getOrDefault("PG_HOST", "127.0.0.1");
    private static final String PORT = System.getenv().getOrDefault("PG_PORT", "5432");
    private static final String DB   = System.getenv().getOrDefault("PG_DB", "mydb");
    private static final String USER = System.getenv().getOrDefault("PG_USER", "myuser");
    private static final String PASS = System.getenv().getOrDefault("PG_PASS", "passwd");

    public static void main(String[] args) {
        SessionFactory sf = HibernateUtil.buildSessionFactory();

        UserDao userDao = new UserDao(sf);
        PaymentDao paymentDao = new PaymentDao(sf);
        TagDao tagDao = new TagDao(sf);

        // create a user
        User u = userDao.findByUsername("alice").orElseGet(() -> {
            User nu = new User();
            nu.setUsername("alice");
            return userDao.create(nu);
        });

        // create a payment for the user
        Payment p = paymentDao.findById(1L).orElseGet(() -> {
            Payment np = new Payment();
            np.setUser(u);
            np.setAmount(new BigDecimal("19.99"));
            return paymentDao.create(np);
        });

        // create or get a tag
        Tag t = tagDao.findByName("groceries").orElseGet(() -> {
            Tag nt = new Tag();
            nt.setName("groceries");
            return tagDao.create(nt);
        });

        try {
            paymentDao.addTagToPayment(p.getId(), t.getId());
        }
        catch (RuntimeException ex) {
            log.error("Could not add tag to payment: {}", ex.getMessage());
        }

        System.out.println("Done sample operations.");

        HibernateUtil.shutdown();
    }

    public void example() {
        String url = String.format("jdbc:postgresql://%s:%s/%s", HOST, PORT, DB);

        try (Connection conn = DriverManager.getConnection(url, USER, PASS)) {
            log.info("Connected to PostgreSQL: " + url);

            // insert sample (use prepared statement)
            String insertSql = "INSERT INTO users (username) VALUES (?) ON CONFLICT (username) DO NOTHING RETURNING id";
            try (PreparedStatement pst = conn.prepareStatement(insertSql)) {
                pst.setString(1, "alice");
                try (ResultSet rs = pst.executeQuery()) {
                    if (rs.next()) {
                        log.info("Inserted id=" + rs.getInt(1));
                    } else {
                        log.info("Insert skipped (user may already exist).");
                    }
                }
            }

            // query
            String q = "SELECT id, username FROM users ORDER BY id";
            try (PreparedStatement pst = conn.prepareStatement(q);
                ResultSet rs = pst.executeQuery()) {
                log.info("Users:");
                while (rs.next()) {
                    log.info("id={} user={}",
                            rs.getInt("id"), rs.getString("username"));
                }
            }

        } catch (SQLException e) {
            log.error("DB error: " + e.getMessage());
            e.printStackTrace();
        }
    }
}

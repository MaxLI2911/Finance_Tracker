package com.financetracker.dao;

import com.financetracker.model.Payment;
import com.financetracker.model.Tag;

import org.hibernate.Hibernate;
import org.hibernate.SessionFactory;
import org.hibernate.query.Query;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public class PaymentDao extends BaseDao {
    public PaymentDao(SessionFactory sf) { super(sf); }

    public Payment create(Payment p) {
        return tx(sess -> { sess.persist(p); return p; });
    }

    public Optional<Payment> findById(Long id) {
        return tx(sess -> Optional.ofNullable(sess.find(Payment.class, id)));
    }

    public List<Payment> findByUserId(Long userId) {
        return tx(sess -> {
            Query<Payment> q = sess.createQuery("FROM Payment p WHERE p.user.id = :uid ORDER BY p.createdAt DESC", Payment.class);
            q.setParameter("uid", userId);
            return q.list();
        });
    }

    public void addTagToPayment(Long paymentId, Long tagId) {
        tx(sess -> {
            Payment p = sess.find(Payment.class, paymentId);
            if (p == null) throw new IllegalArgumentException("Payment not found");

            Tag t = sess.find(Tag.class, tagId);
            if (t == null) throw new IllegalArgumentException("Tag not found");

            p.getTags().add(t);

            return null;
        });
    }
}

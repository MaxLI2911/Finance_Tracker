package com.financetracker;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AppTest {

    @Test
    void simpleSanity() {
        assertEquals(2, 1 + 1);
    }

    @Test
    void nonEmptyString() {
        String s = "hello";
        assertNotNull(s);
        assertTrue(s.length() > 0);
    }
}
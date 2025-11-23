-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 23 Nov 2025 pada 14.40
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `videobelajar_db`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `tutor_name` varchar(100) NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `products`
--

INSERT INTO `products` (`id`, `tutor_name`, `title`, `description`, `price`, `image`, `createdAt`) VALUES
(1, 'Deris Pakiding', 'Cloud Computing', 'Belajar IT Infrastructure', 350000.00, NULL, '2025-11-04 22:17:40'),
(4, 'Derpak', 'Learn Basic Javascript', 'Belajar basic Javascript untuk pemula', 250000.00, NULL, '2025-11-23 10:42:12'),
(5, 'Deris', 'Python for data visualization', 'Belajar basic visualisasi menggunakan pemrograman Python', 250000.00, NULL, '2025-11-23 10:43:08'),
(6, 'Pakiding', 'Intermediate UI/UX Design and Product Management', 'Belajar UI/UX designe tingkat lanjut', 450000.00, NULL, '2025-11-23 10:44:31'),
(7, 'Pakiding', 'Pengenalan dasar UI/UX dengan Figma', 'pengenalan dasar UI/UX dengan figma untuk pemula', 200000.00, NULL, '2025-11-23 10:46:12'),
(8, 'Pakiding', 'Pengenalan dasar pemrograman Python', 'Belajar pemrograman Python tingkat dasar', 200000.00, NULL, '2025-11-23 10:47:14'),
(9, 'Pakiding', 'Infrastructure Cloud Computing', 'Belajar pemodelan arsitektur cloud computing tingkat lanjut', 375000.00, NULL, '2025-11-23 10:48:43');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT current_timestamp(),
  `fullname` varchar(100) NOT NULL,
  `verification_token` varchar(255) DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `phone`, `avatar`, `createdAt`, `fullname`, `verification_token`, `is_verified`) VALUES
(18, 'Derpaki@test.com', '$2b$10$Ec4y/VDv1iLVFLJJw8ho8eTIGpuVAxKSmF.FXopQY1vAHpphLHd4.', NULL, '/images/profile.png', '2025-11-21 18:47:20', 'Deris2', NULL, 1),
(19, 'pakiding@test.com', '$2b$10$/frZ2njRPoY06.URN5l/J.4ZVfBDnUxOgljIX4/q5//L/hphj4jj6', NULL, '/uploads/1763900116606-bakugo.jpg', '2025-11-23 05:17:36', 'Deris Pakiding', NULL, 1);

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

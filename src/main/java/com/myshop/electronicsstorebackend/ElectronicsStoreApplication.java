package com.myshop.electronicsstorebackend;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ElectronicsStoreApplication {
	public static void main(String[] args) {
		SpringApplication.run(ElectronicsStoreApplication.class, args);
	}
}

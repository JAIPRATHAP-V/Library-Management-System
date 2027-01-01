package com.smartlibrary.service;

import com.smartlibrary.entity.LibrarySetting;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.LibrarySettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SettingService {

    private final LibrarySettingRepository settingRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<LibrarySetting> getAllSettings() {
        return settingRepository.findAll();
    }

    @Transactional(readOnly = true)
    public String getSetting(String key, String defaultValue) {
        return settingRepository.findBySettingKey(key)
                .map(LibrarySetting::getSettingValue)
                .orElse(defaultValue);
    }

    @Transactional(readOnly = true)
    public int getIntSetting(String key, int defaultValue) {
        try {
            return Integer.parseInt(getSetting(key, String.valueOf(defaultValue)));
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    @Transactional(readOnly = true)
    public BigDecimal getBigDecimalSetting(String key, BigDecimal defaultValue) {
        try {
            return new BigDecimal(getSetting(key, defaultValue.toString()));
        } catch (Exception e) {
            return defaultValue;
        }
    }

    @Transactional(readOnly = true)
    public boolean getBooleanSetting(String key, boolean defaultValue) {
        return Boolean.parseBoolean(getSetting(key, String.valueOf(defaultValue)));
    }

    @Transactional
    public LibrarySetting updateSetting(String key, String value) {
        LibrarySetting setting = settingRepository.findBySettingKey(key)
                .orElseThrow(() -> new ResourceNotFoundException("Setting not found with key: " + key));

        setting.setSettingValue(value);
        LibrarySetting saved = settingRepository.save(setting);
        auditLogService.log("UPDATE_SETTING", "LibrarySetting", key, "Updated value to: " + value);
        return saved;
    }
}

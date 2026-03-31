import React from 'react';
import ProfileWizard from './ProfileWizard';
import { apiFetch } from '../api/client';

const ProfileEditor = ({ profile, onSaved, onCancel }) => {
    const handleUpdate = async (data) => {
        const payload = {
            account: {
                fullName: data.account.fullName.trim(),
                email: data.account.email.trim(),
                mobile: data.account.mobile
            },
            userType: data.userType,
            student: data.userType === 'student' ? data.student : null,
            professional: data.userType === 'professional' ? data.professional : null,
            preferences: data.preferences,
            assessment: data.assessment
        };

        const userId = localStorage.getItem('nexusai.userId');
        if (!userId) {
            throw new Error('User not found. Please log in again.');
        }

        await apiFetch(`/api/profile/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        });

        onSaved?.(payload);
    };

    return (
        <ProfileWizard
            mode="edit"
            initialData={profile}
            onSubmit={handleUpdate}
            onCancel={onCancel}
        />
    );
};

export default ProfileEditor;

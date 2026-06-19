import { useState } from 'react';
import SettingsScheduler from '../ClinicSettings/SettingsScheduler/SettingsScheduler';
import GeneralSettings from '../ClinicSettings/GeneralSettings/GeneralSettings';

const ClinicSettings = () => {
  const [schedulerDate, setSchedulerDate] = useState(new Date()); // to save scheduler date
  return (
    <div className="flex w-full flex-col items-start justify-start gap-2">
      <GeneralSettings />
      <SettingsScheduler
        setSchedulerDate={setSchedulerDate}
        schedulerDate={schedulerDate}
      />
    </div>
  );
};

export default ClinicSettings;

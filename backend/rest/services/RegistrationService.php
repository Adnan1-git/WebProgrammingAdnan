<?php
require_once __DIR__ . '/BaseService.php';
require_once __DIR__ . '/../dao/RegistrationDao.php';
require_once __DIR__ . '/../dao/EventDao.php';

class RegistrationService extends BaseService
{
    protected $entity_name = 'Registration';
    private $event_dao;

    public function __construct($dao = null, $event_dao = null)
    {
        parent::__construct($dao ?? new RegistrationDao());
        $this->event_dao = $event_dao ?? new EventDao();
    }

    protected function validate(array $registration, bool $partial): void
    {
        Validator::required($registration, ['event_id', 'user_id']);

        $event = $this->event_dao->get_by_id($registration['event_id']);
        if (!$event) {
            throw new ValidationException("Event with id {$registration['event_id']} does not exist.");
        }

        // Rule: the event must not be fully booked
        if (!empty($event['capacity'])) {
            $taken = $this->dao->count_by_event($registration['event_id']);
            if ($taken >= $event['capacity']) {
                throw new ValidationException("This event is fully booked.");
            }
        }
    }

    public function get_by_event($event_id)
    {
        return $this->dao->get_by_event($event_id);
    }

    public function get_by_user($user_id)
    {
        return $this->dao->get_by_user($user_id);
    }


    public function register($user_id, $event_id)
{
    return $this->add(['user_id' => $user_id, 'event_id' => $event_id]);
}
}